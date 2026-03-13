"use client";

import { socket } from "@/lib/socket";
import { createPeerConnection } from "@/utils/webrtc";
import {
  useGetChatsAllMessagesQuery,
  useGetProfileQuery,
} from "@/redux/features/AuthAPI";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import ChatSidebar from "./ChatSidebar";
import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";
import { ChatMessageItem, ChatSelection } from "./types";

type ApiMessage = {
  _id: string;
  chat: string | { _id: string };
  sender:
    | string
    | {
        _id: string;
        full_name?: string;
        user_name?: string;
      };
  content?: string;
  createdAt: string;
};

type CallType = "audio" | "video";

type IncomingCallPayload = {
  from: string;
  chatId: string;
  callType: CallType;
};

type StreamCardProps = {
  stream: MediaStream;
  label: string;
  muted?: boolean;
  callType: CallType;
};

function StreamCard({ stream, label, muted = false, callType }: StreamCardProps) {
  const mediaRef = useCallback((node: HTMLVideoElement | null) => {
    if (!node) return;
    node.srcObject = stream;
  }, [stream]);

  return (
    <div className="relative overflow-hidden rounded-xl bg-[#111827]">
      <video
        ref={mediaRef}
        autoPlay
        playsInline
        muted={muted}
        className={`h-52 w-full object-cover ${callType === "audio" ? "hidden" : ""}`}
      />
      {callType === "audio" && (
        <div className="flex h-52 w-full items-center justify-center text-sm font-semibold text-white">
          {label}
        </div>
      )}
      <span className="absolute bottom-2 left-2 rounded bg-black/50 px-2 py-1 text-xs text-white">
        {label}
      </span>
    </div>
  );
}

export default function ChatLayout() {
  const [selectedChat, setSelectedChat] = useState<ChatSelection | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [isPeerTyping, setIsPeerTyping] = useState(false);
  const [callType, setCallType] = useState<CallType | null>(null);
  const [callState, setCallState] = useState<"idle" | "calling" | "in-call">("idle");
  const [incomingCall, setIncomingCall] = useState<IncomingCallPayload | null>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  const messagePage = 1;
  const messageLimit = 30;
  const peerConnectionsRef = useRef<Record<string, RTCPeerConnection>>({});
  const pendingOffersRef = useRef<Record<string, RTCSessionDescriptionInit>>({});
  const outgoingTargetsRef = useRef<string[]>([]);
  const activeChatIdRef = useRef<string | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);

  const { data: profileResponse } = useGetProfileQuery(undefined);
  const currentUserId =
    profileResponse?.data?._id ||
    profileResponse?.data?.id ||
    profileResponse?.data?.data?._id ||
    profileResponse?.data?.data?.id;
  const currentUserName =
    profileResponse?.data?.full_name ||
    profileResponse?.data?.user_name ||
    profileResponse?.data?.data?.full_name ||
    profileResponse?.data?.data?.user_name ||
    "You";

  const {
    data: messagesResponse,
    isFetching: isMessagesFetching,
  } = useGetChatsAllMessagesQuery(
    {
      chatId: selectedChat?.id,
      page: messagePage,
      limit: messageLimit,
    },
    { skip: !selectedChat?.id },
  );

  const apiMessages: ApiMessage[] = messagesResponse?.data?.data ?? [];

  const normalizedMessages = useMemo(
    () =>
      [...apiMessages]
        .reverse()
        .map((message) => {
          const senderId =
            typeof message.sender === "string"
              ? message.sender
              : message.sender?._id || "";
          const senderName =
            typeof message.sender === "string"
              ? "User"
              : message.sender?.full_name || message.sender?.user_name || "User";
          const chatId =
            typeof message.chat === "string" ? message.chat : message.chat?._id || "";

          return {
            id: message._id,
            chatId,
            senderId,
            senderName,
            content: message.content || "",
            createdAt: message.createdAt,
          };
        }),
    [apiMessages],
  );

  useEffect(() => {
    if (!selectedChat?.id) {
      setMessages((prev) => (prev.length ? [] : prev));
      return;
    }
    setMessages((prev) => {
      if (prev.length !== normalizedMessages.length) return normalizedMessages;

      const isSame = prev.every(
        (message, index) =>
          message.id === normalizedMessages[index]?.id &&
          message.content === normalizedMessages[index]?.content &&
          message.createdAt === normalizedMessages[index]?.createdAt,
      );

      return isSame ? prev : normalizedMessages;
    });
  }, [normalizedMessages, selectedChat?.id]);

  useEffect(() => {
    if (!selectedChat?.id) return;
    if (!socket.connected) {
      socket.connect();
    }
    socket.emit("join_chat", selectedChat.id);
  }, [selectedChat?.id]);

  useEffect(() => {
    if (!currentUserId) return;
    if (!socket.connected) {
      socket.connect();
    }
    socket.emit("join_chat", currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    activeChatIdRef.current = selectedChat?.id || null;
  }, [selectedChat?.id]);

  useEffect(() => {
    localStreamRef.current = localStream;
  }, [localStream]);

  useEffect(() => {
    const onReceiveMessage = (incoming: ApiMessage) => {
      const incomingChatId =
        typeof incoming.chat === "string" ? incoming.chat : incoming.chat?._id;
      if (!selectedChat?.id || incomingChatId !== selectedChat.id) return;

      const normalized: ChatMessageItem = {
        id: incoming._id,
        chatId: incomingChatId,
        senderId:
          typeof incoming.sender === "string"
            ? incoming.sender
            : incoming.sender?._id || "",
        senderName:
          typeof incoming.sender === "string"
            ? "User"
            : incoming.sender?.full_name || incoming.sender?.user_name || "User",
        content: incoming.content || "",
        createdAt: incoming.createdAt || new Date().toISOString(),
      };

      setMessages((prev) => {
        if (prev.some((item) => item.id === normalized.id)) return prev;
        return [...prev, normalized];
      });
    };

    const onTyping = (payload: { chatId: string; userId: string }) => {
      if (!selectedChat?.id || payload.chatId !== selectedChat.id) return;
      if (payload.userId === currentUserId) return;
      setIsPeerTyping(true);
    };

    const onStopTyping = (payload: { chatId: string; userId: string }) => {
      if (!selectedChat?.id || payload.chatId !== selectedChat.id) return;
      if (payload.userId === currentUserId) return;
      setIsPeerTyping(false);
    };

    socket.on("receive_message", onReceiveMessage);
    socket.on("user_typing", onTyping);
    socket.on("user_stop_typing", onStopTyping);

    return () => {
      socket.off("receive_message", onReceiveMessage);
      socket.off("user_typing", onTyping);
      socket.off("user_stop_typing", onStopTyping);
    };
  }, [selectedChat?.id, currentUserId]);

  const closePeer = (peerId: string) => {
    const pc = peerConnectionsRef.current[peerId];
    if (pc) {
      pc.close();
      delete peerConnectionsRef.current[peerId];
    }
    setRemoteStreams((prev) => {
      const next = { ...prev };
      delete next[peerId];
      return next;
    });
  };

  const endCurrentCall = useCallback((notifyPeers: boolean) => {
    if (notifyPeers) {
      const peerIds = new Set([
        ...Object.keys(peerConnectionsRef.current),
        ...outgoingTargetsRef.current,
      ]);
      peerIds.forEach((peerId) => {
        socket.emit("end_call", { to: peerId });
      });
    }

    Object.keys(peerConnectionsRef.current).forEach((peerId) => closePeer(peerId));

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
    }

    outgoingTargetsRef.current = [];
    setLocalStream(null);
    setRemoteStreams({});
    setCallType(null);
    setIncomingCall(null);
    setCallState("idle");
  }, []);

  useEffect(() => {
    return () => {
      endCurrentCall(false);
    };
  }, [endCurrentCall]);

  const ensureLocalStream = async (nextCallType: CallType) => {
    if (localStream) return localStream;

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
      video: nextCallType === "video",
    });
    setLocalStream(stream);
    return stream;
  };

  const setupPeerConnection = (peerId: string, stream: MediaStream) => {
    if (peerConnectionsRef.current[peerId]) return peerConnectionsRef.current[peerId];

    const pc = createPeerConnection(socket, peerId);
    stream.getTracks().forEach((track) => {
      const alreadyAdded = pc
        .getSenders()
        .some((sender) => sender.track?.id === track.id);
      if (!alreadyAdded) {
        pc.addTrack(track, stream);
      }
    });
    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      if (!remoteStream) return;
      setRemoteStreams((prev) => ({ ...prev, [peerId]: remoteStream }));
      setCallState("in-call");
    };

    pc.onconnectionstatechange = () => {
      if (["failed", "disconnected", "closed"].includes(pc.connectionState)) {
        closePeer(peerId);
      }
    };

    peerConnectionsRef.current[peerId] = pc;
    return pc;
  };

  const createOfferForPeer = async (peerId: string, stream: MediaStream) => {
    const pc = setupPeerConnection(peerId, stream);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit("webrtc_offer", { to: peerId, offer });
  };

  const startCall = async (nextCallType: CallType) => {
    if (!selectedChat?.id) {
      toast.error("Please select a chat first");
      return;
    }

    const participantTargets = (selectedChat.participantIds || []).filter(
      (participantId) => participantId && participantId !== currentUserId,
    );
    const targetIds =
      participantTargets.length > 0
        ? participantTargets
        : [selectedChat.peerId].filter(Boolean);

    if (!targetIds.length) {
      toast.error("No participants available for call");
      return;
    }

    try {
      if (!socket.connected) {
        socket.connect();
      }

      const stream = await ensureLocalStream(nextCallType);
      setCallType(nextCallType);
      setCallState("calling");
      outgoingTargetsRef.current = targetIds as string[];

      (targetIds as string[]).forEach((peerId) => {
        socket.emit("call_user", {
          to: peerId,
          chatId: selectedChat.id,
          callType: nextCallType,
        });
      });

    } catch {
      toast.error("Could not access microphone/camera");
    }
  };

  const applyOfferFromPeer = async (
    from: string,
    offer: RTCSessionDescriptionInit,
    effectiveCallType: CallType,
  ) => {
    const stream = await ensureLocalStream(effectiveCallType);
    const pc = setupPeerConnection(from, stream);
    await pc.setRemoteDescription(new RTCSessionDescription(offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit("webrtc_answer", { to: from, answer });
  };

  const acceptIncomingCall = async () => {
    if (!incomingCall) return;

    try {
      const stream = await ensureLocalStream(incomingCall.callType);
      setCallType(incomingCall.callType);
      setCallState("in-call");
      outgoingTargetsRef.current = [incomingCall.from];
      socket.emit("accept_call", { to: incomingCall.from });
      setupPeerConnection(incomingCall.from, stream);
      const queuedOffer = pendingOffersRef.current[incomingCall.from];
      if (queuedOffer) {
        await applyOfferFromPeer(incomingCall.from, queuedOffer, incomingCall.callType);
        delete pendingOffersRef.current[incomingCall.from];
      }
      socket.emit("join_chat", incomingCall.chatId);
      setIncomingCall(null);
    } catch {
      toast.error("Could not access microphone/camera");
    }
  };

  const rejectIncomingCall = () => {
    if (!incomingCall) return;
    socket.emit("reject_call", { to: incomingCall.from });
    setIncomingCall(null);
  };

  useEffect(() => {
    const onIncomingCall = (payload: IncomingCallPayload) => {
      setIncomingCall(payload);
      setCallType(payload.callType);
    };

    const onCallAccepted = async ({ from }: { from: string }) => {
      setCallState("in-call");
      try {
        const stream = await ensureLocalStream(callType || "audio");
        await createOfferForPeer(from, stream);
      } catch {
        toast.error("Failed to establish call");
      }
    };

    const onCallRejected = ({ from }: { from: string }) => {
      outgoingTargetsRef.current = outgoingTargetsRef.current.filter(
        (peerId) => peerId !== from,
      );
      closePeer(from);
      if (!outgoingTargetsRef.current.length) {
        toast.error("Call rejected");
        endCurrentCall(false);
      }
    };

    const onOffer = async ({
      from,
      offer,
    }: {
      from: string;
      offer: RTCSessionDescriptionInit;
    }) => {
      const incomingForCaller =
        incomingCall && incomingCall.from === from && callState !== "in-call";

      if (incomingForCaller) {
        pendingOffersRef.current[from] = offer;
        return;
      }

      try {
        await applyOfferFromPeer(from, offer, callType || "audio");
      } catch {
        toast.error("Failed to process call offer");
      }
    };

    const onAnswer = async ({
      from,
      answer,
    }: {
      from: string;
      answer: RTCSessionDescriptionInit;
    }) => {
      const pc = peerConnectionsRef.current[from];
      if (!pc) return;
      await pc.setRemoteDescription(new RTCSessionDescription(answer));
    };

    const onIceCandidate = async ({
      from,
      candidate,
    }: {
      from: string;
      candidate: RTCIceCandidateInit;
    }) => {
      const pc = peerConnectionsRef.current[from];
      if (!pc) return;
      await pc.addIceCandidate(new RTCIceCandidate(candidate));
    };

    const onCallEnded = ({ from }: { from: string }) => {
      closePeer(from);
      if (Object.keys(peerConnectionsRef.current).length === 0) {
        endCurrentCall(false);
      }
    };

    socket.on("incoming_call", onIncomingCall);
    socket.on("call_accepted", onCallAccepted);
    socket.on("call_rejected", onCallRejected);
    socket.on("webrtc_offer", onOffer);
    socket.on("webrtc_answer", onAnswer);
    socket.on("webrtc_ice_candidate", onIceCandidate);
    socket.on("call_ended", onCallEnded);

    return () => {
      socket.off("incoming_call", onIncomingCall);
      socket.off("call_accepted", onCallAccepted);
      socket.off("call_rejected", onCallRejected);
      socket.off("webrtc_offer", onOffer);
      socket.off("webrtc_answer", onAnswer);
      socket.off("webrtc_ice_candidate", onIceCandidate);
      socket.off("call_ended", onCallEnded);
    };
  }, [callType, endCurrentCall, incomingCall, callState]);

  const handleSendMessage = (text: string) => {
    if (!selectedChat?.id || !text.trim()) return;

    socket.emit(
      "send_message",
      { chatId: selectedChat.id, message: text.trim() },
      (response: { success: boolean; message?: ApiMessage | string }) => {
        if (!response?.success) return;
        const payload =
          typeof response.message === "string" ? null : response.message;
        if (!payload) return;

        const normalized: ChatMessageItem = {
          id: payload._id,
          chatId:
            typeof payload.chat === "string" ? payload.chat : payload.chat?._id || "",
          senderId:
            typeof payload.sender === "string"
              ? payload.sender
              : payload.sender?._id || "",
          senderName:
            typeof payload.sender === "string"
              ? "You"
              : payload.sender?.full_name || payload.sender?.user_name || "You",
          content: payload.content || "",
          createdAt: payload.createdAt || new Date().toISOString(),
        };

        setMessages((prev) => {
          if (prev.some((item) => item.id === normalized.id)) return prev;
          return [...prev, normalized];
        });
      },
    );
  };

  const handleTypingStart = () => {
    if (!selectedChat?.id) return;
    socket.emit("typing_start", { chatId: selectedChat.id });
  };

  const handleTypingStop = () => {
    if (!selectedChat?.id) return;
    socket.emit("typing_stop", { chatId: selectedChat.id });
  };

  return (
    <div className="flex h-[calc(100dvh-4rem)] overflow-hidden bg-[#f5f7fb] text-[#1f2937]">
      <div
        className={`${selectedChat ? "hidden md:flex" : "flex"} min-h-0 w-full md:w-[360px] md:border-r md:border-[#e6eaf2] md:bg-white`}
      >
        <ChatSidebar
          onSelectChat={setSelectedChat}
          selectedChatId={selectedChat?.id || null}
        />
      </div>
      <div
        className={`${selectedChat ? "flex" : "hidden md:flex"} min-h-0 flex-1 flex-col bg-[#f8f9fc]`}
      >
        <ChatHeader
          chat={selectedChat}
          onStartAudioCall={() => startCall("audio")}
          onStartVideoCall={() => startCall("video")}
          onBack={() => setSelectedChat(null)}
        />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ChatMessages
            chat={selectedChat}
            messages={messages}
            currentUserId={currentUserId}
            isTyping={isPeerTyping}
            isLoading={isMessagesFetching}
          />
        </div>
        <ChatInput
          disabled={!selectedChat?.id}
          onSend={handleSendMessage}
          onTypingStart={handleTypingStart}
          onTypingStop={handleTypingStop}
        />
      </div>

      {incomingCall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-3 md:px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-[0_20px_50px_rgba(15,23,42,0.25)]">
            <h3 className="text-xl font-semibold text-[#1f2a44]">Incoming call</h3>
            <p className="mt-2 text-sm text-[#6f7d95]">
              {incomingCall.callType === "video" ? "Video" : "Audio"} call from{" "}
              <span className="font-semibold text-[#1f2a44]">
                {incomingCall.from}
              </span>
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={rejectIncomingCall}
                className="rounded-xl border border-[#d8e0ec] px-4 py-2 text-sm font-semibold text-[#334258] transition hover:bg-[#f6f8fb]"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={acceptIncomingCall}
                className="rounded-xl bg-[#2f68f4] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#2457d6]"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {callState !== "idle" && (
        <div className="fixed inset-0 z-40 bg-black/70 p-2 md:p-4">
          <div className="mx-auto flex h-full w-full max-w-5xl flex-col rounded-2xl bg-[#0f172a] p-3 md:p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-lg font-semibold text-white">
                  {selectedChat?.name || "Call"}
                </p>
                <p className="text-sm text-slate-300">
                  {callState === "calling" ? "Calling..." : "In call"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => endCurrentCall(true)}
                className="rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white hover:bg-red-600"
              >
                End Call
              </button>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-2 overflow-y-auto md:grid-cols-2 md:gap-3">
              {localStream && (
                <StreamCard
                  stream={localStream}
                  label={`${currentUserName} (You)`}
                  muted
                  callType={callType || "audio"}
                />
              )}
              {Object.entries(remoteStreams).map(([peerId, stream]) => (
                <StreamCard
                  key={peerId}
                  stream={stream}
                  label={peerId}
                  callType={callType || "audio"}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
