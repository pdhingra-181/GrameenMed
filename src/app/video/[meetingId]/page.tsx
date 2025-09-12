
'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, getDoc, setDoc, onSnapshot, updateDoc, deleteDoc, collection, addDoc, getDocs, Unsubscribe } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import Link from 'next/link';

const servers = {
  iceServers: [
    {
      urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'],
    },
  ],
  iceCandidatePoolSize: 10,
};

export default function VideoPage() {
  const params = useParams();
  const meetingId = params.meetingId as string;
  const [user, loading] = useAuthState(auth);
  const { toast } = useToast();

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [callStatus, setCallStatus] = useState<'loading' | 'active' | 'ended' | 'permission-denied'>('loading');
  const [isConnecting, setIsConnecting] = useState(true);

  // This is the primary useEffect hook that manages the entire call lifecycle.
  useEffect(() => {
    if (!user || !meetingId || typeof window === 'undefined') return;

    let peerConnection: RTCPeerConnection;
    let localStream: MediaStream;
    const unsubscribes: Unsubscribe[] = [];

    // Flag to prevent cleanup race conditions
    let isCallActive = true;

    const setupAndStartCall = async () => {
      // 1. Get user media
      try {
        localStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        localStreamRef.current = localStream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = localStream;
        }
      } catch (error) {
        console.error("Error accessing media devices.", error);
        setCallStatus('permission-denied');
        return; // Stop execution if we can't get media
      }

      setCallStatus('active');

      // 2. Setup Peer Connection
      peerConnection = new RTCPeerConnection(servers);
      pcRef.current = peerConnection;

      // Add local tracks to the connection
      localStream.getTracks().forEach(track => {
        peerConnection.addTrack(track, localStream);
      });

      // Setup remote stream
      const remoteStream = new MediaStream();
      remoteStreamRef.current = remoteStream;
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;
      }

      peerConnection.ontrack = (event) => {
        event.streams[0].getTracks().forEach(track => {
          remoteStream.addTrack(track);
        });
      };

      peerConnection.onconnectionstatechange = () => {
        if (peerConnection.connectionState === 'connected') {
          setIsConnecting(false);
        }
        if (['disconnected', 'failed', 'closed'].includes(peerConnection.connectionState)) {
           if(isCallActive) hangUp();
        }
      };

      // 3. Signaling logic with Firestore
      const callDocRef = doc(db, 'calls', meetingId);
      const offerCandidatesRef = collection(callDocRef, 'offerCandidates');
      const answerCandidatesRef = collection(callDocRef, 'answerCandidates');

      peerConnection.onicecandidate = event => {
        if (event.candidate) {
          getDoc(callDocRef).then(docSnap => {
            if (docSnap.exists() && docSnap.data().answer) {
              addDoc(answerCandidatesRef, event.candidate.toJSON());
            } else {
              addDoc(offerCandidatesRef, event.candidate.toJSON());
            }
          });
        }
      };

      // Check if we are the caller or the answerer
      const callDocSnap = await getDoc(callDocRef);

      if (!callDocSnap.exists()) { // We are the caller
        const offerDescription = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offerDescription);
        await setDoc(callDocRef, { offer: { sdp: offerDescription.sdp, type: offerDescription.type } });
        
        // Listen for the answer
        const unsubAnswer = onSnapshot(callDocRef, (snapshot) => {
          const data = snapshot.data();
          if (!peerConnection.currentRemoteDescription && data?.answer) {
            const answerDescription = new RTCSessionDescription(data.answer);
            peerConnection.setRemoteDescription(answerDescription);
          }
        });
        unsubscribes.push(unsubAnswer);

        // Listen for answerer's ICE candidates
        const unsubAnswerCandidates = onSnapshot(answerCandidatesRef, (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added') {
              peerConnection.addIceCandidate(new RTCIceCandidate(change.doc.data()));
            }
          });
        });
        unsubscribes.push(unsubAnswerCandidates);

      } else { // We are the answerer
        const offerDescription = callDocSnap.data().offer;
        await peerConnection.setRemoteDescription(new RTCSessionDescription(offerDescription));

        const answerDescription = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answerDescription);
        await updateDoc(callDocRef, { answer: { type: answerDescription.type, sdp: answerDescription.sdp } });

        // Listen for caller's ICE candidates
        const unsubOfferCandidates = onSnapshot(offerCandidatesRef, (snapshot) => {
          snapshot.docChanges().forEach((change) => {
            if (change.type === 'added') {
               peerConnection.addIceCandidate(new RTCIceCandidate(change.doc.data()));
            }
          });
        });
        unsubscribes.push(unsubOfferCandidates);
      }
    };

    const hangUp = async () => {
      if (!isCallActive) return;
      isCallActive = false;
      
      setCallStatus('ended');

      // Stop all media tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach(track => track.stop());
      }
      
      // Close the peer connection
      if (pcRef.current) {
        pcRef.current.close();
      }

      // Unsubscribe from all Firestore listeners
      unsubscribes.forEach(unsub => unsub());

      // Clean up Firestore document
      if(meetingId) {
        try {
          const callDocRef = doc(db, 'calls', meetingId);
          const offerCandidatesSnapshot = await getDocs(collection(callDocRef, 'offerCandidates'));
          offerCandidatesSnapshot.forEach(doc => deleteDoc(doc.ref));
          
          const answerCandidatesSnapshot = await getDocs(collection(callDocRef, 'answerCandidates'));
          answerCandidatesSnapshot.forEach(doc => deleteDoc(doc.ref));
          
          await deleteDoc(callDocRef);
        } catch (error) {
          console.error("Error cleaning up Firestore:", error);
        }
      }
      toast({ title: "Call Ended" });
    };

    // Start the call logic
    setupAndStartCall();

    // The single, most important cleanup function
    return () => {
      hangUp();
    };

  }, [user, meetingId]); // Only re-run if user or meetingId changes


  const toggleMute = () => {
      if(localStreamRef.current) {
          localStreamRef.current.getAudioTracks().forEach(track => track.enabled = !track.enabled);
          setIsMuted(!isMuted);
      }
  }

  const toggleCamera = () => {
      if(localStreamRef.current) {
          localStreamRef.current.getVideoTracks().forEach(track => track.enabled = !track.enabled);
          setIsCameraOff(!isCameraOff);
      }
  }

  if (loading || callStatus === 'loading') {
    return <div className="flex flex-col gap-4 justify-center items-center h-screen"><Loader2 className="h-12 w-12 animate-spin" /><p>Initializing call...</p></div>;
  }
  
  if (callStatus === 'permission-denied') {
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

  if (callStatus === 'ended') {
    return (
        <div className="flex flex-col justify-center items-center h-screen p-4 text-center">
            <h1 className="text-3xl font-bold mb-4">Call Ended</h1>
            <p className="mb-8 text-muted-foreground">You have left the meeting.</p>
            <Button asChild><Link href="/">Return to Home</Link></Button>
        </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-black text-white p-4">
       <div className="relative flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative w-full h-full bg-gray-900 rounded-lg overflow-hidden">
            <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
            {isConnecting && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80">
                    <div className="text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                        <p>Waiting for the other person to join...</p>
                    </div>
                </div>
            )}
        </div>
        <div className="relative w-full h-full hidden md:block bg-gray-800 rounded-lg overflow-hidden">
             <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
             {isCameraOff && <div className="absolute inset-0 flex items-center justify-center bg-gray-800"><VideoOff className="h-12 w-12 text-white" /></div>}
        </div>
        {/* Mobile picture-in-picture */}
        <div className="absolute bottom-20 right-6 w-32 h-48 md:hidden border-2 border-gray-700 rounded-lg overflow-hidden">
            <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            {isCameraOff && <div className="absolute inset-0 flex items-center justify-center bg-gray-800/80"><VideoOff className="h-8 w-8 text-white" /></div>}
        </div>
      </div>

      <div className="flex justify-center items-center gap-4 p-4 mt-4 bg-gray-900/50 rounded-full max-w-xs mx-auto">
        <Button variant={isMuted ? "destructive" : "secondary"} size="icon" className="rounded-full h-14 w-14" onClick={toggleMute}>
            {isMuted ? <MicOff /> : <Mic />}
        </Button>
         <Button variant={isCameraOff ? "destructive" : "secondary"} size="icon" className="rounded-full h-14 w-14" onClick={toggleCamera}>
            {isCameraOff ? <VideoOff /> : <Video />}
        </Button>
        <Button variant="destructive" size="icon" className="rounded-full h-14 w-14" onClick={() => (pcRef.current as any)?.close()}>
            <PhoneOff />
        </Button>
      </div>
    </div>
  );
}

