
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

  const [pc, setPc] = useState<RTCPeerConnection | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);


  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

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
    setupMedia();
  }, [toast]);
  

  useEffect(() => {
    if (!localStream || !user || !meetingId) return;

    let isMounted = true;
    const peerConnection = new RTCPeerConnection(servers);
    setPc(peerConnection);

    localStream.getTracks().forEach((track) => {
      peerConnection.addTrack(track, localStream);
    });
    
    const remoteS = new MediaStream();
    setRemoteStream(remoteS);

    peerConnection.ontrack = (event) => {
      event.streams[0].getTracks().forEach((track) => {
        remoteS.addTrack(track);
      });
    };
    
    if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteS;
    }


    const callDocRef = doc(db, 'calls', meetingId);
    const offerCandidatesRef = collection(callDocRef, 'offerCandidates');
    const answerCandidatesRef = collection(callDocRef, 'answerCandidates');

    peerConnection.onicecandidate = (event) => {
      if (isMounted && event.candidate) {
        addDoc(answerCandidatesRef, event.candidate.toJSON());
      }
    };

    const createOffer = async () => {
        const offerDescription = await peerConnection.createOffer();
        await peerConnection.setLocalDescription(offerDescription);

        const offer = {
            sdp: offerDescription.sdp,
            type: offerDescription.type,
        };
        
        await setDoc(callDocRef, { offer, creator: user.uid });
    };

    const answerCall = async () => {
        if (!isMounted) return;
        const callSnapshot = await getDoc(callDocRef);
        if (isMounted && callSnapshot.exists() && callSnapshot.data().offer) {
            const offerDescription = callSnapshot.data().offer;
            await peerConnection.setRemoteDescription(new RTCSessionDescription(offerDescription));
            
            const answerDescription = await peerConnection.createAnswer();
            await peerConnection.setLocalDescription(answerDescription);

            const answer = {
                type: answerDescription.type,
                sdp: answerDescription.sdp,
            };
            
            await updateDoc(callDocRef, { answer });

             // Listen for ICE candidates from the offerer
            onSnapshot(offerCandidatesRef, (snapshot) => {
                snapshot.docChanges().forEach((change) => {
                    if (isMounted && change.type === 'added') {
                        peerConnection.addIceCandidate(new RTCIceCandidate(change.doc.data()));
                    }
                });
            });
        }
    }
    
    // Logic to decide who creates offer and who answers
    getDoc(callDocRef).then(docSnapshot => {
        // if you are the second person to join, you answer
        if (isMounted && docSnapshot.exists() && docSnapshot.data().creator !== user.uid) {
            answerCall();
        } else {
             // If the doc doesn't exist, or if you are the creator, you might create an offer.
             // To prevent race conditions, only the designated creator should create the offer.
             if(isMounted && !docSnapshot.exists()){
                createOffer();
             }
        }
    });
    
    // Listen for the answer to be set by the other peer.
    const unsubscribe = onSnapshot(callDocRef, (snapshot) => {
      const data = snapshot.data();
      if (isMounted && !peerConnection.currentRemoteDescription && data?.answer) {
        const answerDescription = new RTCSessionDescription(data.answer);
        peerConnection.setRemoteDescription(answerDescription);
      }
    });

    // Listen for ICE candidates from the answerer
    if(peerConnection.currentRemoteDescription){
        const unsubscribeCandidates = onSnapshot(answerCandidatesRef, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (isMounted && change.type === 'added') {
                    peerConnection.addIceCandidate(new RTCIceCandidate(change.doc.data()));
                }
            });
        });
        // Detach listener on cleanup
        // return () => unsubscribeCandidates();
    }
    
    return () => {
        isMounted = false;
        if(peerConnection.signalingState !== 'closed') {
          peerConnection.close();
        }
        unsubscribe();
    }

  }, [localStream, meetingId, user]);

  const handleHangUp = async () => {
    if (pc) {
      pc.close();
    }
    if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
    }
    setCallEnded(true);

    if(meetingId) {
        // Clean up firestore documents
        const callDocRef = doc(db, 'calls', meetingId);
        const offerCandidatesSnapshot = await getDocs(collection(callDocRef, 'offerCandidates'));
        offerCandidatesSnapshot.forEach(async (doc) => await deleteDoc(doc.ref));
        const answerCandidatesSnapshot = await getDocs(collection(callDocRef, 'answerCandidates'));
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
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 relative">
        <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover rounded-lg bg-gray-900" />
        <video ref={localVideoRef} autoPlay playsInline muted className="w-48 h-36 object-cover rounded-lg bg-gray-800 absolute bottom-4 right-4 md:static md:w-full md:h-full" />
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
