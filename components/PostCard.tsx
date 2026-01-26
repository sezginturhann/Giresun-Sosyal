
import React, { useState } from 'react';
import { Heart, MessageCircle, Share2, MoreHorizontal } from 'lucide-react';
import { Post } from '../types';

interface PostCardProps {
  post: Post;
  onLike: (id: string) => void;
}

const PostCard: React.FC<PostCardProps> = ({ post, onLike }) => {
  const [isLiked, setIsLiked] = useState(post.isLiked || false);
  const [likesCount, setLikesCount] = useState(post.likes);

  const handleLike = () => {
    const newLiked = !isLiked;
    setIsLiked(newLiked);
    setLikesCount(prev => newLiked ? prev + 1 : prev - 1);
    onLike(post.id);
  };

  return (
    <div className="border-b border-slate-100 p-4 md:p-6 hover:bg-slate-50 transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex space-x-3">
          <img src={post.userAvatar} className="w-12 h-12 rounded-full object-cover border-2 border-slate-100 group-hover:border-emerald-200 transition-colors" alt={post.userName} />
          <div>
            <h3 className="font-bold text-slate-900 leading-tight hover:text-emerald-600 cursor-pointer transition-colors">{post.userName}</h3>
            <p className="text-sm text-slate-500">{post.userHandle} · {new Date(post.timestamp).toLocaleDateString()}</p>
          </div>
        </div>
        <button className="text-slate-400 hover:text-slate-600 p-1">
          <MoreHorizontal size={20} />
        </button>
      </div>

      <div className="mb-4">
        <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">{post.content}</p>
      </div>

      {post.image && (
        <div className="mb-4 rounded-2xl overflow-hidden border border-slate-100 shadow-sm transition-transform duration-500 hover:shadow-md">
          <img src={post.image} className="w-full h-auto object-cover max-h-[500px]" alt="Post content" loading="lazy" />
        </div>
      )}

      <div className="flex items-center space-x-6 pt-2">
        <button 
          onClick={handleLike}
          className={`flex items-center space-x-2 transition-colors ${isLiked ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'}`}
        >
          <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
          <span className="text-sm font-medium">{likesCount}</span>
        </button>
        <button className="flex items-center space-x-2 text-slate-500 hover:text-emerald-600 transition-colors">
          <MessageCircle size={20} />
          <span className="text-sm font-medium">{post.comments.length}</span>
        </button>
        <button className="flex items-center space-x-2 text-slate-500 hover:text-emerald-600 transition-colors">
          <Share2 size={20} />
        </button>
      </div>
    </div>
  );
};

export default PostCard;
