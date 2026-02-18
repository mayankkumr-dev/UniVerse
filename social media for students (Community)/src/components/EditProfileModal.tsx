import { useState } from 'react';
import { X } from 'lucide-react';
import { User } from '../App';

type EditProfileModalProps = {
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onSave: (updatedUser: Partial<User>) => void;
};

export function EditProfileModal({ isOpen, onClose, user, onSave }: EditProfileModalProps) {
  const [formData, setFormData] = useState({
    name: user.name,
    bio: user.bio,
    class: user.class,
    examTarget: user.examTarget,
    location: user.location,
    subjects: user.subjects.join(', '),
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updatedData = {
      ...formData,
      subjects: formData.subjects.split(',').map(s => s.trim()).filter(s => s),
    };
    
    onSave(updatedData);
    onClose();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 lg:p-6 border-b border-gray-200">
          <h2 className="text-lg lg:text-xl">Edit Profile</h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="space-y-4 lg:space-y-5">
            {/* Profile Picture Section */}
            <div className="flex items-center gap-3 lg:gap-4 pb-4 lg:pb-5 border-b border-gray-100">
              <img 
                src={user.avatar} 
                alt={user.name}
                className="w-16 h-16 lg:w-20 lg:h-20 rounded-full object-cover"
              />
              <div>
                <p className="text-xs lg:text-sm mb-1">{user.username}</p>
                <button 
                  type="button"
                  className="text-xs lg:text-sm text-blue-600 hover:text-blue-700"
                >
                  Change profile photo
                </button>
              </div>
            </div>

            {/* Name */}
            <div>
              <label className="block text-sm mb-2">Full Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3 lg:px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500 text-sm lg:text-base"
                placeholder="Enter your name"
              />
            </div>

            {/* Bio */}
            <div>
              <label className="block text-sm mb-2">Bio</label>
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleChange}
                rows={3}
                className="w-full px-3 lg:px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500 resize-none text-sm lg:text-base"
                placeholder="Tell us about yourself"
              />
              <p className="text-xs text-gray-500 mt-1">
                {formData.bio.length} / 150 characters
              </p>
            </div>

            {/* Class */}
            <div>
              <label className="block text-sm mb-2">Class</label>
              <select
                name="class"
                value={formData.class}
                onChange={handleChange}
                className="w-full px-3 lg:px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500 text-sm lg:text-base"
              >
                <option value="Class 6">Class 6</option>
                <option value="Class 7">Class 7</option>
                <option value="Class 8">Class 8</option>
                <option value="Class 9">Class 9</option>
                <option value="Class 10">Class 10</option>
                <option value="Class 11">Class 11</option>
                <option value="Class 12">Class 12</option>
              </select>
            </div>

            {/* Exam Target */}
            <div>
              <label className="block text-sm mb-2">Target Exam</label>
              <select
                name="examTarget"
                value={formData.examTarget}
                onChange={handleChange}
                className="w-full px-3 lg:px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500 text-sm lg:text-base"
              >
                <option value="NEET 2025">NEET 2025</option>
                <option value="NEET 2026">NEET 2026</option>
                <option value="NEET 2027">NEET 2027</option>
                <option value="JEE 2025">JEE 2025</option>
                <option value="JEE 2026">JEE 2026</option>
                <option value="JEE 2027">JEE 2027</option>
                <option value="CBSE Board 2025">CBSE Board 2025</option>
                <option value="CBSE Board 2026">CBSE Board 2026</option>
                <option value="CBSE Board 2027">CBSE Board 2027</option>
                <option value="ICSE Board 2025">ICSE Board 2025</option>
                <option value="ICSE Board 2026">ICSE Board 2026</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Subjects */}
            <div>
              <label className="block text-sm mb-2">Subjects</label>
              <input
                type="text"
                name="subjects"
                value={formData.subjects}
                onChange={handleChange}
                className="w-full px-3 lg:px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500 text-sm lg:text-base"
                placeholder="e.g., Physics, Chemistry, Biology (comma separated)"
              />
              <p className="text-xs text-gray-500 mt-1">
                Separate multiple subjects with commas
              </p>
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm mb-2">Location</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full px-3 lg:px-4 py-2 border border-gray-300 rounded-lg outline-none focus:border-blue-500 text-sm lg:text-base"
                placeholder="e.g., Mumbai, India"
              />
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex gap-3 mt-6 pt-4 lg:pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 lg:px-6 py-2.5 lg:py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm lg:text-base"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 lg:px-6 py-2.5 lg:py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 text-sm lg:text-base"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}