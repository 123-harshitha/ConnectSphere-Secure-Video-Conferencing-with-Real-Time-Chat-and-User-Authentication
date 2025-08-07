import React, { useEffect, useRef, useState } from 'react'
import io from "socket.io-client";
import { Badge, IconButton, TextField, Button } from '@mui/material';
import VideocamIcon from '@mui/icons-material/Videocam';
import VideocamOffIcon from '@mui/icons-material/VideocamOff'
import styles from "../styles/videoComponent.module.css";
import CallEndIcon from '@mui/icons-material/CallEnd'
import MicIcon from '@mui/icons-material/Mic'
import MicOffIcon from '@mui/icons-material/MicOff'
import ScreenShareIcon from '@mui/icons-material/ScreenShare';
import StopScreenShareIcon from '@mui/icons-material/StopScreenShare'
import ChatIcon from '@mui/icons-material/Chat'
import { useNavigate } from "react-router-dom";
import server from '../environment';




// Server URL
const server = server; // or your deployed server URL

var connections = {}

const peerConfigConnections = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" }
  ]
}

export default function VideoMeetComponent() {
  const socketRef = useRef();
  const socketIdRef = useRef();
  const navigate = useNavigate();


  const previewVideoRef = useRef();
  const localVideoRef = useRef();

  const [videoAvailable, setVideoAvailable] = useState(true);
  const [audioAvailable, setAudioAvailable] = useState(true);

  const [video, setVideo] = useState(true);
  const [audio, setAudio] = useState(true);
  const [screen, setScreen] = useState(false);

  const [showModal, setModal] = useState(true);
  const [screenAvailable, setScreenAvailable] = useState(false);

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [newMessages, setNewMessages] = useState(0);

  const [askForUsername, setAskForUsername] = useState(true);
  const [username, setUsername] = useState("");

  const [videos, setVideos] = useState([])

  useEffect(() => {
    getPermissions();
  }, [])

  const getPermissions = async () => {
    try {
      const videoPermission = await navigator.mediaDevices.getUserMedia({ video: true });
      setVideoAvailable(!!videoPermission);
      const audioPermission = await navigator.mediaDevices.getUserMedia({ audio: true });
      setAudioAvailable(!!audioPermission);

      setScreenAvailable(!!navigator.mediaDevices.getDisplayMedia);

      if (videoPermission || audioPermission) {
        const userMediaStream = await navigator.mediaDevices.getUserMedia({ video: videoPermission, audio: audioPermission });
        window.localStream = userMediaStream;

        if (previewVideoRef.current) {
          previewVideoRef.current.srcObject = userMediaStream;
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (video !== undefined && audio !== undefined) {
      getUserMedia();
    }
  }, [video, audio])

  const getUserMediaSuccess = (stream) => {
    try {
      if (window.localStream) {
        window.localStream.getTracks().forEach(track => track.stop())
      }
    } catch (e) { }

    window.localStream = stream

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream
    }

    for (let id in connections) {
      if (id === socketIdRef.current) continue

      stream.getTracks().forEach(track => {
        connections[id].addTrack(track, stream)
      })

      connections[id].createOffer().then((description) => {
        connections[id].setLocalDescription(description)
          .then(() => {
            socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
          })
          .catch(e => console.log(e))
      })
    }
  }

  const getUserMedia = () => {
    if ((video && videoAvailable) || (audio && audioAvailable)) {
      navigator.mediaDevices.getUserMedia({ video: video, audio: audio })
        .then(getUserMediaSuccess)
        .catch((e) => console.log(e))
    } else {
      try {
        if (localVideoRef.current && localVideoRef.current.srcObject) {
          let tracks = localVideoRef.current.srcObject.getTracks()
          tracks.forEach(track => track.stop())
        }
      } catch (e) { }
    }
  }

  const getDislayMediaSuccess = (stream) => {
    try {
      if (window.localStream) {
        window.localStream.getTracks().forEach(track => track.stop())
      }
    } catch (e) { }

    window.localStream = stream
    if(localVideoRef.current) {
      localVideoRef.current.srcObject = stream
    }

    for (let id in connections) {
      if (id === socketIdRef.current) continue

      stream.getTracks().forEach(track => {
        connections[id].addTrack(track, stream)
      })

      connections[id].createOffer().then((description) => {
        connections[id].setLocalDescription(description)
          .then(() => {
            socketRef.current.emit('signal', id, JSON.stringify({ 'sdp': connections[id].localDescription }))
          })
          .catch(e => console.log(e))
      })
    }

    stream.getTracks().forEach(track => track.onended = () => {
      setScreen(false)
      getUserMedia();
    })
  }

  const gotMessageFromServer = (fromId, message) => {
    var signal = JSON.parse(message)

    if (fromId !== socketIdRef.current) {
      if (signal.sdp) {
        connections[fromId].setRemoteDescription(new RTCSessionDescription(signal.sdp)).then(() => {
          if (signal.sdp.type === 'offer') {
            connections[fromId].createAnswer().then((description) => {
              connections[fromId].setLocalDescription(description).then(() => {
                socketRef.current.emit('signal', fromId, JSON.stringify({ 'sdp': connections[fromId].localDescription }))
              }).catch(e => console.log(e))
            }).catch(e => console.log(e))
          }
        }).catch(e => console.log(e))
      }

      if (signal.ice) {
        connections[fromId].addIceCandidate(new RTCIceCandidate(signal.ice)).catch(e => console.log(e))
      }
    }
  }

  const connectToSocketServer = () => {
    socketRef.current = io.connect(server, { secure: false })

    socketRef.current.on('signal', gotMessageFromServer)

    socketRef.current.on('connect', () => {
      socketRef.current.emit('join-call', window.location.href)
      socketIdRef.current = socketRef.current.id

      socketRef.current.on('chat-message', (msgObj) => {
        // msgObj is expected to be an object like { type, sender, senderId, content, timestamp }
        addMessage(msgObj.content, msgObj.sender, msgObj.senderId);
      })

      socketRef.current.on('user-left', (id) => {
        setVideos((videos) => videos.filter((video) => video.socketId !== id))
      })

      socketRef.current.on('user-joined', (id, clients) => {
        clients.forEach((socketListId) => {
          if (socketListId === socketIdRef.current) return;

          connections[socketListId] = new RTCPeerConnection(peerConfigConnections)

          connections[socketListId].onicecandidate = function (event) {
            if (event.candidate != null) {
              socketRef.current.emit('signal', socketListId, JSON.stringify({ 'ice': event.candidate }))
            }
          }

          connections[socketListId].ontrack = (event) => {
            setVideos((videos) => {
              const videoExists = videos.find(video => video.socketId === socketListId)
              if (videoExists) {
                return videos.map(video =>
                  video.socketId === socketListId ? { ...video, stream: event.streams[0] } : video
                )
              } else {
                return [...videos, { socketId: socketListId, stream: event.streams[0] }]
              }
            })
          };

          if (window.localStream) {
            window.localStream.getTracks().forEach(track => {
              connections[socketListId].addTrack(track, window.localStream)
            })
          }
        })

        if (id === socketIdRef.current) {
          for (let id2 in connections) {
            if (id2 === socketIdRef.current) continue

            try {
              window.localStream.getTracks().forEach(track => {
                connections[id2].addTrack(track, window.localStream)
              })
            } catch (e) { }

            connections[id2].createOffer().then((description) => {
              connections[id2].setLocalDescription(description)
                .then(() => {
                  socketRef.current.emit('signal', id2, JSON.stringify({ 'sdp': connections[id2].localDescription }))
                })
                .catch(e => console.log(e))
            })
          }
        }
      })
    })
  }

  // Handlers
  const handleVideo = () => setVideo(!video);
  const handleAudio = () => setAudio(!audio);
  const handleScreen = () => setScreen(!screen);

  useEffect(() => {
    if (screen !== undefined) {
      if (screen) {
        navigator.mediaDevices.getDisplayMedia({ video: true, audio: true })
          .then(getDislayMediaSuccess)
          .catch(console.error);
      } else {
        getUserMedia();
      }
    }
  }, [screen])

const handleEndCall = () => {
  try {
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const tracks = localVideoRef.current.srcObject.getTracks();
      tracks.forEach((track) => track.stop());
    }
  } catch (e) {
    console.error(e);
  }

  navigate('/home');
};


  const addMessage = (data, sender, socketIdSender) => {
    // Defensive: convert object to string if needed to avoid React error
    const safeData = typeof data === 'string' ? data : JSON.stringify(data);

    setMessages((prevMessages) => [
      ...prevMessages,
      { sender: sender, data: safeData }
    ]);
    if (socketIdSender !== socketIdRef.current) {
      setNewMessages((prevNewMessages) => prevNewMessages + 1);
    }
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    // Emit a structured message object with content and metadata
    socketRef.current.emit('chat-message', {
      type: 'text',
      sender: username,
      senderId: socketIdRef.current,
      content: message,
      timestamp: new Date().toISOString()
    });

    setMessage("");
  }

  const connect = () => {
    if (!username.trim()) {
      alert("Please enter username");
      return;
    }
    setAskForUsername(false);
    getMedia();
  }

  const getMedia = () => {
    setVideo(videoAvailable);
    setAudio(audioAvailable);
    connectToSocketServer();
  }

  useEffect(() => {
    if (!askForUsername && window.localStream && localVideoRef.current) {
      localVideoRef.current.srcObject = window.localStream;
    }
  }, [askForUsername]);

  return (
    <div>
      {askForUsername ? (
        <div className={styles.lobbyContainer}>
          <h2>Enter into Lobby</h2>
          <TextField
            className={styles.usernameInput}
            label="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            variant="outlined"
          />
          <Button className={styles.connectButton} variant="contained" onClick={connect}>Connect</Button>

          <div className={styles.previewVideoContainer}>
            <video className={styles.previewVideo} ref={previewVideoRef} autoPlay muted />
          </div>
        </div>
      ) : (
        <div className={styles.meetVideoContainer}>
          {showModal && (
            <div className={styles.chatRoom}>
              <div className={styles.chatContainer}>
                <h1>Chat</h1>
                <div className={styles.chattingDisplay}>
                  {messages.length > 0 ? (
                    messages.map((item, index) => (
                      <div style={{ marginBottom: "20px" }} key={index}>
                        <p style={{ fontWeight: "bold" }}>{item.sender}</p>
                        <p>{item.data}</p>
                      </div>
                    ))
                  ) : (
                    <p>No Messages Yet</p>
                  )}
                </div>

                <div className={styles.chattingArea}>
                  <TextField
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    label="Enter Your chat"
                    variant="outlined"
                    onKeyDown={(e) => { if (e.key === 'Enter') sendMessage() }}
                    fullWidth
                  />
                  <Button variant='contained' onClick={sendMessage}>Send</Button>
                </div>
              </div>
            </div>
          )}

          <div className={styles.buttonContainers}>
            <IconButton onClick={handleVideo} style={{ color: "white" }}>
              {video ? <VideocamIcon /> : <VideocamOffIcon />}
            </IconButton>
            <IconButton onClick={handleEndCall} style={{ color: "red" }}>
              <CallEndIcon />
            </IconButton>
            <IconButton onClick={handleAudio} style={{ color: "white" }}>
              {audio ? <MicIcon /> : <MicOffIcon />}
            </IconButton>

            {screenAvailable && (
              <IconButton onClick={handleScreen} style={{ color: "white" }}>
                {screen ? <StopScreenShareIcon /> : <ScreenShareIcon />}
              </IconButton>
            )}

            <IconButton onClick={() => setModal(!showModal)} style={{ color: newMessages > 0 ? "yellow" : "white" }}>
              <Badge badgeContent={newMessages} color="secondary">
                <ChatIcon />
              </Badge>
            </IconButton>
          </div>

          <video
            className={styles.meetUserVideo}
            ref={localVideoRef}
            autoPlay
            muted
          />

          <div className={styles.conferenceView}>
            {videos.map((video) => (
              <div key={video.socketId}>
                <video
                  className={styles.conferenceVideo}
                  autoPlay
                  playsInline
                  ref={ref => {
                    if (ref && video.stream) {
                      ref.srcObject = video.stream
                    }
                  }}
                />
                <h2>{video.socketId}</h2>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
