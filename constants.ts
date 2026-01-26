
import { Post, User } from './types';

export const CURRENT_USER: User = {
  id: 'me',
  name: 'Yankı Demir',
  handle: '@yankidemir',
  avatar: 'https://picsum.photos/seed/user123/200',
  bio: 'AI enthusiast & Senior Frontend Engineer. Building the future of social.',
  followers: 1240,
  following: 850
};

export const MOCK_USERS: User[] = [
  {
    id: 'u1',
    name: 'Zeynep Kaya',
    handle: '@zeynepk',
    avatar: 'https://picsum.photos/seed/zeynep/200',
    bio: 'Digital nomad & Photography lover. 📸',
    followers: 2100,
    following: 400
  },
  {
    id: 'u2',
    name: 'Can Yıldız',
    handle: '@canyildiz',
    avatar: 'https://picsum.photos/seed/can/200',
    bio: 'Software Architect. Learning Gemini API. 🤖',
    followers: 128,
    following: 12
  },
  {
    id: 'u3',
    name: 'Merve Aras',
    handle: '@merve_aras',
    avatar: 'https://picsum.photos/seed/merve/200',
    bio: 'UX Designer. Making the web beautiful.',
    followers: 3400,
    following: 1200
  }
];

export const INITIAL_POSTS: Post[] = [
  {
    id: '1',
    userId: 'u1',
    userName: 'Zeynep Kaya',
    userHandle: '@zeynepk',
    userAvatar: 'https://picsum.photos/seed/zeynep/200',
    content: 'Bugün harika bir doğa yürüyüşü yaptık! Doğanın enerjisi gerçekten paha biçilemez. 🌿✨',
    image: 'https://picsum.photos/seed/nature/800/600',
    likes: 42,
    comments: [],
    timestamp: new Date(Date.now() - 3600000)
  },
  {
    id: '2',
    userId: 'u2',
    userName: 'Can Yıldız',
    userHandle: '@canyildiz',
    userAvatar: 'https://picsum.photos/seed/can/200',
    content: 'Yeni projem üzerinde çalışmaya başladım. Gemini API kullanarak harika bir özellik ekliyorum. Takipte kalın!',
    likes: 128,
    comments: [],
    timestamp: new Date(Date.now() - 7200000)
  }
];
