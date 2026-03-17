'use client'
import React, { createContext, useContext, useState, useEffect, useRef } from 'react'
import { useSocket } from './SocketContext'
import Peer from 'simple-peer'

interface CallContextType {
  call: any
  callAccepted: boolean
  myVideo: React.RefObject<HTMLVideoElement>
  userVideo: React.RefObject<HTMLVideoElement>
  stream: MediaStream | undefined
  name: string
  setName: (name: string) => void
  callEnded: boolean
  me: string
  callUser: (id: string) => void
  leaveCall: () => void
  answerCall: () => void
  startCall: (user: any, video: boolean) => void
}

const CallContext = createContext<CallContextType | undefined>(undefined)

export const CallProvider = ({ children }: { children: React.ReactNode }) => {
  const { socket } = useSocket()
  const [callAccepted, setCallAccepted] = useState(false)
  const [callEnded, setCallEnded] = useState(false)
  const [stream, setStream] = useState<MediaStream>()
  const [name, setName] = useState('')
  const [call, setCall] = useState<any>({})
  const [me, setMe] = useState('')

  const myVideo = useRef<HTMLVideoElement>(null)
  const userVideo = useRef<HTMLVideoElement>(null)
  const connectionRef = useRef<any>()

  useEffect(() => {
    if (socket) {
      socket.on('me', (id: string) => setMe(id))
      socket.on('callUser', ({ from, name: callerName, signal }: any) => {
        setCall({ isReceivingCall: true, from, name: callerName, signal })
      })
    }
  }, [socket])

  const startCall = (user: any, video: boolean) => {
    navigator.mediaDevices.getUserMedia({ video, audio: true })
      .then((currentStream) => {
        setStream(currentStream)
        if (myVideo.current) myVideo.current.srcObject = currentStream

        const peer = new Peer({ initiator: true, trickle: false, stream: currentStream })

        peer.on('signal', (data) => {
          socket?.emit('callUser', { userToCall: user._id, signalData: data, from: me, name })
        })

        peer.on('stream', (currentStream) => {
          if (userVideo.current) userVideo.current.srcObject = currentStream
        })

        socket?.on('callAccepted', (signal: any) => {
          setCallAccepted(true)
          peer.signal(signal)
        })

        connectionRef.current = peer
      })
  }

  const answerCall = () => {
    setCallAccepted(true)
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((currentStream) => {
        setStream(currentStream)
        if (myVideo.current) myVideo.current.srcObject = currentStream

        const peer = new Peer({ initiator: false, trickle: false, stream: currentStream })

        peer.on('signal', (data) => {
          socket?.emit('answerCall', { signal: data, to: call.from })
        })

        peer.on('stream', (currentStream) => {
          if (userVideo.current) userVideo.current.srcObject = currentStream
        })

        peer.signal(call.signal)
        connectionRef.current = peer
      })
  }

  const leaveCall = () => {
    setCallEnded(true)
    connectionRef.current?.destroy()
    window.location.reload()
  }

  const callUser = (id: string) => {
    // Placeholder for direct ID calling if needed
  }

  return (
    <CallContext.Provider value={{
      call,
      callAccepted,
      myVideo,
      userVideo,
      stream,
      name,
      setName,
      callEnded,
      me,
      callUser,
      leaveCall,
      answerCall,
      startCall
    }}>
      {children}
    </CallContext.Provider>
  )
}

export const useCall = () => {
  const context = useContext(CallContext)
  if (context === undefined) {
    throw new Error('useCall must be used within a CallProvider')
  }
  return context
}
