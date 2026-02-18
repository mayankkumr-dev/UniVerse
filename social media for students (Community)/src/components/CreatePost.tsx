import { useState } from 'react';
import { Image, Tag, HelpCircle, BookOpen, Lightbulb, MessageSquare } from 'lucide-react';

type CreatePostProps = {
  onCreatePost: (content: string, category: 'doubt' | 'resource' | 'tip' | 'general', tags: string[], image?: string) => void;
};

export function CreatePost({ onCreatePost }: CreatePostProps) {
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<'doubt' | 'resource' | 'tip' | 'general'>('general');
  const [showImageInput, setShowImageInput] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);

  const handleSubmit = () => {
    if (content.trim()) {
      onCreatePost(content, category, tags, imageUrl || undefined);
      setContent('');
      setImageUrl('');
      setTags([]);
      setShowImageInput(false);
      setShowTagInput(false);
      setCategory('general');
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const categories = [
    { id: 'doubt' as const, label: 'Doubt', icon: HelpCircle, color: 'text-orange-600 bg-orange-50' },
    { id: 'resource' as const, label: 'Resource', icon: BookOpen, color: 'text-green-600 bg-green-50' },
    { id: 'tip' as const, label: 'Study Tip', icon: Lightbulb, color: 'text-yellow-600 bg-yellow-50' },
    { id: 'general' as const, label: 'General', icon: MessageSquare, color: 'text-blue-600 bg-blue-50' },
  ];

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm mb-6">
      <div className="flex gap-2 mb-4">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
              category === cat.id ? cat.color : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}
          >
            <cat.icon className="w-4 h-4" />
            <span className="text-sm">{cat.label}</span>
          </button>
        ))}
      </div>

      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder={
          category === 'doubt' 
            ? "Ask your doubt... (e.g., Can someone explain Newton's third law?)" 
            : category === 'resource'
            ? "Share study resources... (e.g., Check out these free chemistry notes!)"
            : category === 'tip'
            ? "Share your study tip... (e.g., Here's how I memorize formulas!)"
            : "What's on your mind?"
        }
        className="w-full resize-none border-none outline-none text-lg"
        rows={3}
      />
      
      {showImageInput && (
        <div className="mt-4 mb-4">
          <input
            type="text"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Enter image URL"
            className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-blue-500"
          />
        </div>
      )}

      {showTagInput && (
        <div className="mt-4 mb-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
              placeholder="Add tag (e.g., Physics, NEET, Class12)"
              className="flex-1 px-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-blue-500"
            />
            <button
              onClick={handleAddTag}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Add
            </button>
          </div>
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                >
                  #{tag}
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-blue-900"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex gap-2">
          <button 
            onClick={() => setShowImageInput(!showImageInput)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              showImageInput ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50 text-gray-600'
            }`}
          >
            <Image className="w-5 h-5" />
            <span className="text-sm">Image</span>
          </button>
          <button 
            onClick={() => setShowTagInput(!showTagInput)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              showTagInput ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50 text-gray-600'
            }`}
          >
            <Tag className="w-5 h-5" />
            <span className="text-sm">Tags</span>
          </button>
        </div>
        <button
          onClick={handleSubmit}
          disabled={!content.trim()}
          className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Post
        </button>
      </div>
    </div>
  );
}
