
import React from 'react';
import { UserPlus, UserCheck } from 'lucide-react';
import { User as UserType } from '../types';

interface UserCardProps {
  user: UserType;
  onFollow: (id: string) => void;
}

const UserCard: React.FC<UserCardProps> = ({ user, onFollow }) => {
  return (
    <div className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl hover:shadow-md hover:border-emerald-100 transition-all group">
      <div className="flex items-center space-x-3">
        <img src={user.avatar} className="w-12 h-12 rounded-full object-cover border border-slate-200 group-hover:border-emerald-400" alt={user.name} />
        <div>
          <h4 className="font-bold text-slate-900 text-sm leading-tight group-hover:text-emerald-700">{user.name}</h4>
          <p className="text-xs text-slate-500">{user.handle}</p>
        </div>
      </div>
      <button 
        onClick={() => onFollow(user.id)}
        className={`flex items-center space-x-1 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
          user.isFollowing 
            ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' 
            : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-100'
        }`}
      >
        {user.isFollowing ? (
          <>
            <UserCheck size={14} />
            <span>Takiptesin</span>
          </>
        ) : (
          <>
            <UserPlus size={14} />
            <span>Takip Et</span>
          </>
        )}
      </button>
    </div>
  );
};

export default UserCard;
