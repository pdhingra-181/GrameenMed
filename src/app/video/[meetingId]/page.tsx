
'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { useAuthState } from 'react-firebase-hooks/auth';
import { doc, getDoc, setDoc, onSnapshot, updateDoc, deleteDoc, collection, addDoc, getDocs } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import Link from 'next/link';

// This is a free public STUN server provided by Google.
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

  const pc = useRef<RTCPeerConnection | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  
  // 1. Get user media
  useEffect(() => {
    const setupMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
        setLocalStream(stream);
        setHasCameraPermission(true);
      } catch (error) {
        console.error("Error accessing media devices.", error);
        setHasCameraPermission(false);
        toast({
            variant: 'destructive',
            title: "Camera/Mic Access Denied",
            description: "Please enable permissions to join the call."
        });
      }
    };

    if (user && !localStream) {
        setupMedia();
    }
  }, [user, toast, localStream]);
  

  // 2. Setup WebRTC connection and signaling
  useEffect(() => {
    if (!localStream || !user || !meetingId) return;

    const setupConnection = async () => {
      // Recreate connection if it's not present or closed
      if (!pc.current || pc.current.signalingState === "closed") {
        pc.current = new RTCPeerConnection(servers);

        // Push tracks from local stream to peer connection
        localStream.getTracks().forEach((track) => {
          pc.current!.addTrack(track, localStream);
        });

        // Setup remote stream
        const remoteS = new MediaStream();
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteS;
        }
        pc.current.ontrack = (event) => {
          event.streams[0].getTracks().forEach((track) => {
            remoteS.addTrack(track);
          });
        };
        setRemoteStream(remoteS);
      }

      const peerConnection = pc.current;
      const callDocRef = doc(db, 'calls', meetingId);
      const offerCandidatesRef = collection(callDocRef, 'offerCandidates');
      const answerCandidatesRef = collection(callDocRef, 'answerCandidates');

      peerConnection.onicecandidate = (event) => {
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

      // Start the signaling process
      const docSnap = await getDoc(callDocRef);

      if (!docSnap.exists()) {
        // This user is the caller, create offer
        console.log("Creating offer...");
        try {
            const offerDescription = await peerConnection.createOffer();
            await peerConnection.setLocalDescription(offerDescription);
            const offer = { sdp: offerDescription.sdp, type: offerDescription.type };
            await setDoc(callDocRef, { offer });
        } catch (err) {
            console.error("Error creating offer:", err);
            return; // Exit if offer creation fails
        }
      } else {
        // This user is the answerer
        console.log("Creating answer...");
        try {
            const offerDescription = docSnap.data().offer;
            await peerConnection.setRemoteDescription(new RTCSessionDescription(offerDescription));

            const answerDescription = await peerConnection.createAnswer();
            await peerConnection.setLocalDescription(answerDescription);

            const answer = { type: answerDescription.type, sdp: answerDescription.sdp };
            await updateDoc(callDocRef, { answer });
        } catch(err) {
            console.error("Error creating answer:", err);
            return;
        }
      }
    };
    
    setupConnection();

    // Setup Firestore listeners
    const callDocRef = doc(db, 'calls', meetingId);
    const offerCandidatesRef = collection(callDocRef, 'offerCandidates');
    const answerCandidatesRef = collection(callDocRef, 'answerCandidates');

    const unsubAnswer = onSnapshot(callDocRef, (snapshot) => {
        const data = snapshot.data();
        if (pc.current && !pc.current.currentRemoteDescription && data?.answer) {
            console.log("Setting remote description (answer)...");
            const answerDescription = new RTCSessionDescription(data.answer);
            pc.current.setRemoteDescription(answerDescription);
        }
    });

    const unsubOfferCandidates = onSnapshot(offerCandidatesRef, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
          if (change.type === 'added' && pc.current && pc.current.signalingState !== 'closed') {
              pc.current.addIceCandidate(new RTCIceCandidate(change.doc.data()));
          }
      });
    });

    const unsubAnswerCandidates = onSnapshot(answerCandidatesRef, (snapshot) => {
        snapshot.docChanges().forEach((change) => {
            if (change.type === 'added' && pc.current && pc.current.signalingState !== 'closed') {
                pc.current.addIceCandidate(new RTCIceCandidate(change.doc.data()));
            }
        });
    });

    // Cleanup function
    return () => {
        console.log("Cleaning up video call effect.");
        unsubAnswer();
        unsubOfferCandidates();
        unsubAnswerCandidates();
        if (pc.current) {
            pc.current.close();
        }
    };

  }, [localStream, meetingId, user, toast]);


  const handleHangUp = async () => {
    if (pc.current) {
      pc.current.close();
    }
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
    }
    setCallEnded(true);

    const callDocRef = doc(db, 'calls', meetingId);
    if(callDocRef) {
        const offerCandidatesRef = collection(callDocRef, 'offerCandidates');
        const answerCandidatesRef = collection(callDocRef, 'answerCandidates');
        
        const offerCandidatesSnapshot = await getDocs(offerCandidatesRef);
        offerCandidatesSnapshot.forEach(async (doc) => await deleteDoc(doc.ref));
        
        const answerCandidatesSnapshot = await getDocs(answerCandidatesRef);
        answerCandidatesSnapshot.forEach(async (doc) => await deleteDoc(doc.ref));
        
        await deleteDoc(callDocRef);
    }

    toast({ title: "Call Ended" });
  };
  
  const toggleMute = () => {
      if(localStream) {
          localStream.getAudioTracks().forEach(track => track.enabled = !track.enabled);
          setIsMuted(!isMuted);
      }
  }

  const toggleCamera = () => {
      if(localStream) {
          localStream.getVideoTracks().forEach(track => track.enabled = !track.enabled);
          setIsCameraOff(!isCameraOff);
      }
  }

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-12 w-12 animate-spin" /></div>;
  }
  
  if (hasCameraPermission === false) {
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
    )
  }

  return (
    <div className="flex flex-col h-screen bg-black text-white p-4">
       <div className="relative flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative w-full h-full">
            <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover rounded-lg bg-gray-900" />
            {(!remoteStream || remoteStream.getTracks().length === 0) && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900 rounded-lg">
                    <div className="text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                        <p>Waiting for the other person to join...</p>
                    </div>
                </div>
            )}
        </div>
        <div className="relative w-full h-full hidden md:block">
             <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover rounded-lg bg-gray-800" />
        </div>
        {/* Mobile picture-in-picture */}
        <div className="absolute bottom-6 right-6 w-32 h-48 md:hidden">
            <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover rounded-lg bg-gray-800 border-2 border-gray-700" />
        </div>
      </div>

      <div className="flex justify-center items-center gap-4 p-4 mt-4 bg-gray-900/50 rounded-full max-w-xs mx-auto">
        <Button variant={isMuted ? "destructive" : "secondary"} size="icon" className="rounded-full h-14 w-14" onClick={toggleMute}>
            {isMuted ? <MicOff /> : <Mic />}
        </Button>
         <Button variant={isCameraOff ? "destructive" : "secondary"} size="icon" className="rounded-full h-14 w-14" onClick={toggleCamera}>
            {isCameraOff ? <VideoOff /> : <Video />}
        </Button>
        <Button variant="destructive" size="icon" className="rounded-full h-14 w-14" onClick={handleHangUp}>
            <PhoneOff />
        </Button>
      </div>
    </div>
  );
}
