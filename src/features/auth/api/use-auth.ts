// ===========================================
// AUTH API HOOKS
// ===========================================

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import { useAuthStore } from '@/features/auth/store/auth-store';
import type { IUser } from '@/types';

type User = IUser;

// Query Keys
export const authKeys = {
  user: ['auth', 'user'] as const,
};

// Types
interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// Helper to convert IUser to AuthUser
function mapToAuthUser(user: User): { id: string; email: string; firstName: string; lastName: string; role: User['role']; avatar?: string } {
  return {
    id: user._id.toString(),
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    avatar: user.avatar,
  };
}

// Hooks
export function useCurrentUser() {
  const { setUser, logout } = useAuthStore();

  return useQuery({
    queryKey: authKeys.user,
    queryFn: async () => {
      try {
        const user = await api.get<User>('/auth/me');
        setUser(mapToAuthUser(user));
        return user;
      } catch (error) {
        logout();
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // Consider fresh for 5 minutes
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const { setUser, setAuthenticated } = useAuthStore();

  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      api.post<AuthResponse>('/auth/login', credentials),
    onSuccess: (data) => {
      setUser(mapToAuthUser(data.user));
      setAuthenticated(true);
      queryClient.setQueryData(authKeys.user, data.user);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  const { setUser, setAuthenticated } = useAuthStore();

  return useMutation({
    mutationFn: (data: RegisterData) =>
      api.post<AuthResponse>('/auth/register', data),
    onSuccess: (data) => {
      setUser(mapToAuthUser(data.user));
      setAuthenticated(true);
      queryClient.setQueryData(authKeys.user, data.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const { logout } = useAuthStore();

  return useMutation({
    mutationFn: () => api.post<void>('/auth/logout'),
    onSuccess: () => {
      logout();
      queryClient.removeQueries({ queryKey: authKeys.user });
      queryClient.clear();
    },
  });
}

export function useRefreshToken() {
  return useMutation({
    mutationFn: () => api.post<{ accessToken: string }>('/auth/refresh'),
  });
}
