import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api/client'

export function useCurrentUser() {
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const response = await api.auth.me()
      return response.data.user
    },
    retry: false,
  })
}

export function useUser(userId: string) {
  return useQuery({
    queryKey: ['user', userId],
    queryFn: async () => {
      const response = await api.users.getById(userId)
      return response.data
    },
    enabled: !!userId,
  })
}

export function useSearchUsers(query: string) {
  return useQuery({
    queryKey: ['users', 'search', query],
    queryFn: async () => {
      const response = await api.users.search(query)
      return response.data.users
    },
    enabled: query.length > 0,
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      userId,
      data,
    }: {
      userId: string
      data: any
    }) => {
      const response = await api.users.update(userId, data)
      return response.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['user', variables.userId] })
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    },
  })
}

export function useFollowUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      followerId,
      followingId,
    }: {
      followerId: string
      followingId: string
    }) => {
      const response = await api.users.follow(followerId, followingId)
      return response.data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['user', variables.followingId] })
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    },
  })
}