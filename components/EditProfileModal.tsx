
import React, { useState, useRef } from 'react';
import { X, Camera, User, FileText, Link as LinkIcon, Save, Image as ImageIcon, Upload } from 'lucide-react';
import { User as UserType } from '../types';

interface EditProfileModalProps {
  user: UserType;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedData: Partial<UserType>) => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ user, isOpen, onClose, onSave }) => {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || '');
  const [avatar, setAvatar] = useState(user.avatar);
  const [coverPhoto, setCoverPhoto] = useState(user.coverPhoto || '');
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string) => void) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setter(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ name, bio, avatar, coverPhoto });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-emerald-600 p-6 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center space-x-2">
            <User size={24} />
            <h2 className="text-xl font-black tracking-tight">Profili Düzenle</h2>
          </div>
          <button onClick={onClose} className="hover:bg-white/20 p-2 rounded-full transition-colors">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6 overflow-y-auto custom-scrollbar">
          {/* Cover Photo Preview & Input */}
          <div className="space-y-4">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest px-1">Kapak Fotoğrafı</label>
            <div 
              onClick={() => coverInputRef.current?.click()}
              className="relative group h-32 w-full rounded-2xl overflow-hidden bg-slate-100 border-2 border-slate-50 shadow-inner cursor-pointer"
            >
              {coverPhoto ? (
                <img src={coverPhoto} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="Cover preview" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                   <ImageIcon className="text-white/30" size={40} />
                </div>
              )}
              <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 text-white space-y-1">
                <Camera size={24} />
                <span className="text-[10px] font-bold uppercase">Değiştir</span>
              </div>
            </div>
            <input 
              type="file" 
              className="hidden" 
              ref={coverInputRef} 
              accept="image/*" 
              onChange={(e) => handleFileChange(e, setCoverPhoto)} 
            />
            <div className="w-full relative">
              <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text"
                placeholder="Veya Kapak Fotoğrafı URL Yapıştır"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                value={coverPhoto}
                onChange={(e) => setCoverPhoto(e.target.value)}
              />
            </div>
          </div>

          {/* Avatar Preview & Input */}
          <div className="flex flex-col items-center space-y-4">
            <label className="text-xs font-black text-slate-400 uppercase tracking-widest self-start px-1">Profil Resmi</label>
            <div 
              onClick={() => avatarInputRef.current?.click()}
              className="relative group cursor-pointer"
            >
              <img 
                src={avatar} 
                className="w-24 h-24 rounded-[2rem] object-cover border-4 border-emerald-50 shadow-lg group-hover:brightness-75 transition-all" 
                alt="Preview"
                onError={() => setAvatar('https://picsum.photos/seed/error/200')}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20 rounded-[2rem] text-white space-y-1">
                <Camera size={20} />
                <span className="text-[8px] font-bold uppercase">Yükle</span>
              </div>
            </div>
            <input 
              type="file" 
              className="hidden" 
              ref={avatarInputRef} 
              accept="image/*" 
              onChange={(e) => handleFileChange(e, setAvatar)} 
            />
            <div className="w-full relative">
              <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text"
                placeholder="Veya Profil Resmi URL Yapıştır"
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text"
                placeholder="Ad Soyad"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none font-bold text-slate-800"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="relative">
              <FileText className="absolute left-4 top-4 text-slate-400" size={18} />
              <textarea 
                placeholder="Biyografi (Kendinden bahset hemşerim...)"
                className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none resize-none h-32 text-slate-700"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>
          </div>

          <div className="flex space-x-3 pt-2 shrink-0">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 px-6 py-4 border-2 border-slate-100 rounded-2xl font-bold text-slate-600 hover:bg-slate-50 transition-all"
            >
              İptal
            </button>
            <button 
              type="submit"
              className="flex-1 px-6 py-4 bg-emerald-600 text-white rounded-2xl font-black shadow-lg shadow-emerald-100 hover:bg-emerald-700 active:scale-95 transition-all flex items-center justify-center space-x-2"
            >
              <Save size={20} />
              <span>Kaydet</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal;
