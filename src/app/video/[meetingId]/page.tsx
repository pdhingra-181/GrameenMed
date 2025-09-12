
'use client';

import { useEffect, useRef, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthState } from 'react-firebase-hooks/auth';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  addDoc,
  deleteDoc,
  getDocs,
  updateDoc,
} from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Loader2 } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

// Use Google's public STUN servers.
const servers = {
  iceServers: [
    {
      urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'],
    },
  ],
  iceCandidatePoolSize: 10,
};

export default function VideoPage({ params }: { params: Promise<{ meetingId: string }> }) {
  const { meetingId } = use(params);
  const [user, authLoading] = useAuthState(auth);
  const router = useRouter();
  const { toast } = useToast();
  
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const [hasPermissions, setHasPermissions] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isRemoteStreamActive, setIsRemoteStreamActive] = useState(false);

  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (authLoading) {
        return;
    }
    if (!user) {
        toast({
            variant: "destructive",
            title: "Authentication Required",
            description: "You must be logged in to join a video call.",
        });
        router.push('/register');
        return;
    }

    let unsubscribes: (() => void)[] = [];

    const setup = async () => {
      try {
        localStreamRef.current = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = localStreamRef.current;
        }
        setHasPermissions(true);
      } catch (err) {
        console.error("Error accessing media devices.", err);
        setHasPermissions(false);
        setLoading(false);
        return; // Stop if we don't have permissions
      }
      
      setLoading(false);

      peerConnectionRef.current = new RTCPeerConnection(servers);
      const pc = peerConnectionRef.current;

      // Add local tracks to the connection
      localStreamRef.current.getTracks().forEach(track => {
        pc.addTrack(track, localStreamRef.current!);
      });

      // Setup remote stream
      remoteStreamRef.current = new MediaStream();
      pc.ontrack = (event) => {
        event.streams[0].getTracks().forEach(track => {
          remoteStreamRef.current!.addTrack(track);
        });
        setIsRemoteStreamActive(true);
      };

      const callDocRef = doc(db, 'calls', meetingId);
      const offerCandidatesRef = collection(callDocRef, 'offerCandidates');
      const answerCandidatesRef = collection(callDocRef, 'answerCandidates');

      pc.onicecandidate = async (event) => {
        if (event.candidate) {
          const docSnap = await getDoc(callDocRef);
          if (docSnap.exists() && docSnap.data().answer) {
             addDoc(answerCandidatesRef, event.candidate.toJSON());
          } else {
             addDoc(offerCandidatesRef, event.candidate.toJSON());
          }
        }
      };
      
      pc.onconnectionstatechange = () => {
          if (pc.connectionState === 'disconnected' || pc.connectionState === 'closed' || pc.connectionState === 'failed') {
              handleHangUpClick();
          }
      };

      const docSnap = await getDoc(callDocRef);

      if (!docSnap.exists()) {
        // Caller creates offer
        const offerDescription = await pc.createOffer();
        await pc.setLocalDescription(offerDescription);
        await setDoc(callDocRef, { offer: { sdp: offerDescription.sdp, type: offerDescription.type } });

        const unsub = onSnapshot(callDocRef, (snapshot) => {
          const data = snapshot.data();
          if (!pc.currentRemoteDescription && data?.answer) {
            const answerDescription = new RTCSessionDescription(data.answer);
            pc.setRemoteDescription(answerDescription);
          }
        });
        unsubscribes.push(unsub);

        const unsubCandidates = onSnapshot(answerCandidatesRef, (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added') {
              pc.addIceCandidate(new RTCIceCandidate(change.doc.data()));
            }
          });
        });
        unsubscribes.push(unsubCandidates);

      } else {
        // Callee creates answer
        await pc.setRemoteDescription(new RTCSessionDescription(docSnap.data().offer));
        const answerDescription = await pc.createAnswer();
        await pc.setLocalDescription(answerDescription);
        await updateDoc(callDocRef, { answer: { sdp: answerDescription.sdp, type: answerDescription.type } });

        const unsubCandidates = onSnapshot(offerCandidatesRef, (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added') {
               pc.addIceCandidate(new RTCIceCandidate(change.doc.data()));
            }
          });
        });
        unsubscribes.push(unsubCandidates);
      }
    };
    
    setup();

    return () => {
      unsubscribes.forEach(unsub => unsub());
      handleHangUpClick();
    };
  }, [meetingId, user, authLoading, router, toast]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStreamRef.current) {
        remoteVideoRef.current.srcObject = remoteStreamRef.current;
        remoteVideoRef.current.play().catch(error => {
            console.error('Error attempting to play remote video:', error);
        });
    }
  }, [isRemoteStreamActive]);


  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(track => track.enabled = !track.enabled);
      setIsMuted(prev => !prev);
    }
  };

  const toggleCamera = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach(track => track.enabled = !track.enabled);
      setIsCameraOff(prev => !prev);
    }
  };
  
  const handleHangUpClick = async () => {
    if (callEnded) return;
    setCallEnded(true);
    setIsRemoteStreamActive(false);

    if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
    }
    
    // Clean up Firestore
    try {
        const callDocRef = doc(db, 'calls', meetingId);
        const offerCandidatesSnapshot = await getDocs(collection(callDocRef, 'offerCandidates'));
        offerCandidatesSnapshot.forEach(d => deleteDoc(d.ref));
        
        const answerCandidatesSnapshot = await getDocs(collection(callDocRef, 'answerCandidates'));
        answerCandidatesSnapshot.forEach(d => deleteDoc(d.ref));
        
        await deleteDoc(callDocRef);
    } catch (error) {
        // It's possible the doc is already deleted by the other user
        console.warn("Could not clean up call document, it may have already been deleted.", error);
    }
  };

  if (authLoading || loading) {
    return <div className="flex flex-col gap-4 justify-center items-center h-screen"><Loader2 className="h-12 w-12 animate-spin" /><p>Initializing call...</p></div>;
  }
  
  if (!hasPermissions) {
    return (
        <div className="flex justify-center items-center h-screen p-4">
            <Alert variant="destructive" className="max-w-md">
              <AlertTitle>Camera and Microphone Required</AlertTitle>
              <AlertDescription>
                This application requires access to your camera and microphone for video calls. Please enable permissions in your browser settings and refresh the page.
              </AlertDescription>
            </Alert>
        </div>
    );
  }

  if (callEnded) {
    return (
        <div className="flex flex-col justify-center items-center h-screen p-4 text-center">
            <h1 className="text-3xl font-bold mb-4">Call Ended</h1>
            <p className="mb-8 text-muted-foreground">You have left the meeting.</p>
            <Button asChild><Link href="/">Return to Home</Link></Button>
        </div>
    );
  }

  return (
    <div className="relative flex flex-col h-screen bg-black text-white p-4">
      <div className="relative flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Remote Video */}
        <div className="relative w-full h-full bg-gray-900 rounded-lg overflow-hidden flex items-center justify-center">
            <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
             { !isRemoteStreamActive &&
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80">
                    <div className="text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                        <p>Waiting for the other person to join...</p>
                    </div>
                </div>
            }
        </div>

        {/* Local Video */}
        <div className="relative w-full h-full bg-gray-800 rounded-lg overflow-hidden flex items-center justify-center">
             <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
             {isCameraOff && <div className="absolute inset-0 flex items-center justify-center bg-gray-800/80"><VideoOff className="h-12 w-12 text-white" /></div>}
        </div>
      </div>

      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex justify-center items-center gap-4 p-4 bg-gray-900/50 rounded-full">
        <Button variant={isMuted ? "destructive" : "secondary"} size="icon" className="rounded-full h-14 w-14" onClick={toggleMute}>
            {isMuted ? <MicOff /> : <Mic />}
        </Button>
         <Button variant={isCameraOff ? "destructive" : "secondary"} size="icon" className="rounded-full h-14 w-14" onClick={toggleCamera}>
            {isCameraOff ? <VideoOff /> : <Video />}
        </Button>
        <Button variant="destructive" size="icon" className="rounded-full h-14 w-14" onClick={handleHangUpClick}>
            <PhoneOff />
        </Button>
      </div>
    </div>
  );
}
