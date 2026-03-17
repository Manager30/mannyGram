import { pusherServer } from './pusher'

const mockUsers = [
  { name: 'Alex', avatar: 'https://i.pravatar.cc/150?u=alex' },
  { name: 'Sam', avatar: 'https://i.pravatar.cc/150?u=sam' },
  { name: 'Jess', avatar: 'https://i.pravatar.cc/150?u=jess' },
  { name: 'Chris', avatar: 'https://i.pravatar.cc/150?u=chris' },
]

const mockActions = [
  'liked your post',
  'commented on your story',
  'started following you',
  'mentioned you in a comment',
]

let mockInterval: NodeJS.Timeout | null = null

function generateMockNotification() {
  const user = mockUsers[Math.floor(Math.random() * mockUsers.length)]
  const action = mockActions[Math.floor(Math.random() * mockActions.length)]

  const notification = {
    _id: new Date().getTime().toString(),
    sender: {
      name: user.name,
      username: user.name.toLowerCase(),
      avatar: user.avatar,
    },
    type: action,
    read: false,
    createdAt: new Date().toISOString(),
  }

  // Trigger a Pusher event
  pusherServer.trigger('notifications', 'new-notification', notification)
}

export function startMocking(interval = 3000) {
  if (mockInterval) return
  mockInterval = setInterval(generateMockNotification, interval)
}

export function stopMocking() {
  if (mockInterval) {
    clearInterval(mockInterval)
    mockInterval = null
  }
}
