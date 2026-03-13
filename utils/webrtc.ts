export const createPeerConnection = (socket: any, userId: string) => {
  const peer = new RTCPeerConnection({
    iceServers: [
      {
        urls: "stun:stun.l.google.com:19302",
      },
    ],
  });

  peer.onicecandidate = (event) => {
    if (event.candidate) {
      socket.emit("webrtc_ice_candidate", {
        to: userId,
        candidate: event.candidate,
      });
    }
  };

  return peer;
};
