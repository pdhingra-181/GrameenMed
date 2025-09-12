
'use client';

import { useEffect, useRef, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  getDocs,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Loader2 } from 'lucide-react';
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import Link from 'next/link';

// Use Google's public STUN servers.
const servers = {
  iceServers: [
    {
      urls: ['stun:stun1.l.google.com:19302', 'stun:stun2.l.google.com:19302'],
    },
  ],
  iceCandidatePoolSize: 10,
};

export default function VideoPage({ params }: { params: { meetingId: string } }) {
  const meetingId = params.meetingId;
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [callEnded, setCallEnded] = useState(false);
  const [hasPermissions, setHasPermissions] = useState(false);
  const [loading, setLoading] = useState(true);

  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);

  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // This variable will be used to prevent cleanup race conditions.
    let isMounted = true;
    const unsubscribes: Unsubscribe[] = [];

    const startMedia = async () => {
      try {
        // Get user media first.
        localStreamRef.current = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = localStreamRef.current;
        }
        setHasPermissions(true);
      } catch (err) {
        console.error("Error accessing media devices.", err);
        setHasPermissions(false);
      } finally {
        setLoading(false);
      }
    };

    const setupConnection = async () => {
      if (!hasPermissions || !isMounted) return;

      // Ensure we have a peer connection, create if it doesn't exist or is closed.
      if (!pcRef.current || pcRef.current.signalingState === 'closed') {
        pcRef.current = new RTCPeerConnection(servers);
      }
      const pc = pcRef.current;


      // Push tracks from local stream to peer connection
      localStreamRef.current?.getTracks().forEach((track) => {
        if (!pc.getSenders().find(s => s.track === track)) {
             pc.addTrack(track, localStreamRef.current!);
        }
      });

      // Set up remote stream
      if (!remoteStreamRef.current) {
        remoteStreamRef.current = new MediaStream();
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = remoteStreamRef.current;
        }
      }
      
      pc.ontrack = (event) => {
        event.streams[0].getTracks().forEach((track) => {
          remoteStreamRef.current?.addTrack(track);
        });
      };
      
      const callDocRef = doc(db, 'calls', meetingId);
      const offerCandidatesRef = collection(callDocRef, 'offerCandidates');
      const answerCandidatesRef = collection(callDocRef, 'answerCandidates');

      pc.onicecandidate = (event) => {
        if (event.candidate) {
            getDoc(callDocRef).then(docSnap => {
                if (docSnap.exists() && docSnap.data().answer) {
                     addDoc(answerCandidatesRef, event.candidate.toJSON());
                } else {
                     addDoc(offerCandidatesRef, event.candidate.toJSON());
                }
            })
        }
      };

      const docSnap = await getDoc(callDocRef);

      if (!docSnap.exists()) { // Caller logic
        const offerDescription = await pc.createOffer();
        await pc.setLocalDescription(offerDescription);
        await setDoc(callDocRef, { offer: { sdp: offerDescription.sdp, type: offerDescription.type } });
        
        // Listen for answer
        unsubscribes.push(onSnapshot(callDocRef, (snapshot) => {
            const data = snapshot.data();
            if (isMounted && pc.signalingState !== 'closed' && !pc.currentRemoteDescription && data?.answer) {
                const answerDescription = new RTCSessionDescription(data.answer);
                pc.setRemoteDescription(answerDescription);
            }
        }));

        // Listen for ICE from answerer
        unsubscribes.push(onSnapshot(answerCandidatesRef, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (isMounted && change.type === 'added') {
                    pc.addIceCandidate(new RTCIceCandidate(change.doc.data()));
                }
            });
        }));

      } else { // Callee logic
        const offer = docSnap.data().offer;
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        
        const answerDescription = await pc.createAnswer();
        await pc.setLocalDescription(answerDescription);
        await updateDoc(callDocRef, { answer: { sdp: answerDescription.sdp, type: answerDescription.type } });

        // Listen for ICE from offerer
        unsubscribes.push(onSnapshot(offerCandidatesRef, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (isMounted && change.type === 'added') {
                    pc.addIceCandidate(new RTCIceCandidate(change.doc.data()));
                }
            });
        }));
      }
    };
    
    // Start media, then setup the connection.
    startMedia();
    
    if (hasPermissions) {
        setupConnection();
    }


    const cleanup = async () => {
      isMounted = false;

      // Unsubscribe from all listeners
      unsubscribes.forEach(unsub => unsub());

      // Stop media tracks
      localStreamRef.current?.getTracks().forEach(track => track.stop());

      // Close peer connection
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      
      // Reset video elements
      if (localVideoRef.current) localVideoRef.current.srcObject = null;
      if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
      
      // Clean up Firestore
      if (meetingId) {
        try {
            const callDocRef = doc(db, 'calls', meetingId);
            const offerCandidatesSnapshot = await getDocs(collection(callDocRef, 'offerCandidates'));
            offerCandidatesSnapshot.forEach(d => deleteDoc(d.ref));
            
            const answerCandidatesSnapshot = await getDocs(collection(callDocRef, 'answerCandidates'));
            answerCandidatesSnapshot.forEach(d => deleteDoc(d.ref));
            
            await deleteDoc(callDocRef);
        } catch (error) {
            console.error("Error cleaning up Firestore:", error);
        }
      }
    };
    
    const handleHangUp = () => {
        if (!callEnded) {
            setCallEnded(true);
            cleanup();
        }
    }

    if (pcRef.current) {
        pcRef.current.onconnectionstatechange = () => {
            if (pcRef.current?.connectionState === 'disconnected' || pcRef.current?.connectionState === 'closed' || pcRef.current?.connectionState === 'failed') {
                handleHangUp();
            }
        };
    }
    
    // Return the master cleanup function.
    return () => {
      cleanup();
    };

  }, [meetingId, hasPermissions]); // Re-run effect if permissions are granted.

  const toggleMute = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getAudioTracks().forEach(track => track.enabled = !track.enabled);
      setIsMuted(!isMuted);
    }
  };

  const toggleCamera = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getVideoTracks().forEach(track => track.enabled = !track.enabled);
      setIsCameraOff(!isCameraOff);
    }
  };
  
  const handleHangUpClick = () => {
    if (pcRef.current) {
        pcRef.current.close();
    }
  };


  if (loading) {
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
    <div className="flex flex-col h-screen bg-black text-white p-4">
      <div className="relative flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Remote Video */}
        <div className="relative w-full h-full bg-gray-900 rounded-lg overflow-hidden">
            <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
             { pcRef.current?.getReceivers().length === 0 &&
                <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80">
                    <div className="text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
                        <p>Waiting for the other person to join...</p>
                    </div>
                </div>
            }
        </div>

        {/* Local Video - Large Screen */}
        <div className="relative w-full h-full hidden md:block bg-gray-800 rounded-lg overflow-hidden">
             <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
             {isCameraOff && <div className="absolute inset-0 flex items-center justify-center bg-gray-800"><VideoOff className="h-12 w-12 text-white" /></div>}
        </div>

        {/* Local Video - Mobile Picture-in-Picture */}
        <div className="absolute bottom-20 right-6 w-32 h-48 md:hidden border-2 border-gray-700 rounded-lg overflow-hidden z-10">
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
        <Button variant="destructive" size="icon" className="rounded-full h-14 w-14" onClick={handleHangUpClick}>
            <PhoneOff />
        </Button>
      </div>
    </div>
  );
}

    