
export interface User {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  coverPhoto?: string;
  bio?: string;
  followers: number;
  following: number;
  isFollowing?: boolean;
  email?: string;
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  text: string;
  timestamp: Date;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userHandle: string;
  userAvatar: string;
  content: string;
  image?: string;
  likes: number;
  comments: Comment[];
  timestamp: Date;
  isLiked?: boolean;
}

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'follow';
  userId: string;
  userName: string;
  userAvatar: string;
  postId?: string;
  text: string;
  timestamp: Date;
  isRead: boolean;
}

export interface SearchResult {
  title: string;
  uri: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
