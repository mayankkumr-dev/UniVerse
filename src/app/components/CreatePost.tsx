import { useState, useRef, useCallback } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Image as ImageIcon, Smile, X, Loader2 } from "lucide-react";
import { NativeEmojiPicker } from "./NativeEmojiPicker";
import { supabase } from "../../lib/supabase";

export function CreatePost() {
  const [content, setContent] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [imageUploading, setImageUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const closeEmojiPicker = useCallback(() => setShowEmojiPicker(false), []);

  const handleEmojiClick = (emoji: string) => {
    setContent((prev) => prev + emoji);
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const fileName = `${Date.now()}.${ext}`;
      const { data, error } = await supabase.storage
        .from("post-images")
        .upload(fileName, file, { upsert: true });

      if (error) {
        const localUrl = URL.createObjectURL(file);
        setPreviewImage(localUrl);
      } else {
        const { data: urlData } = supabase.storage
          .from("post-images")
          .getPublicUrl(data.path);
        setPreviewImage(urlData.publicUrl);
      }
    } catch {
      const localUrl = URL.createObjectURL(file);
      setPreviewImage(localUrl);
    } finally {
      setImageUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handlePost = () => {
    if (!content.trim() && !previewImage) return;
    console.log("Posting:", { content, imageUrl: previewImage });
    setContent("");
    setPreviewImage(null);
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-4 md:p-6 transition-all" style={{ boxShadow: 'var(--shadow-card)' }}>
      <div className="flex gap-3 md:gap-4">
        <Avatar className="w-10 h-10 md:w-12 md:h-12 flex-shrink-0">
          <AvatarImage src="" />
          <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white">
            YU
          </AvatarFallback>
        </Avatar>

        <div className="flex-1">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's happening on campus?"
            className="w-full bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none resize-none text-sm md:text-base min-h-[48px]"
            rows={3}
          />

          {/* Image Preview */}
          {previewImage && (
            <div className="relative inline-block mt-2">
              <img src={previewImage} alt="Preview" className="max-h-48 rounded-xl object-cover" />
              <button
                onClick={() => setPreviewImage(null)}
                className="absolute top-2 right-2 w-6 h-6 bg-black/60 text-white rounded-full flex items-center justify-center hover:bg-black/80 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border relative">
            {/* Emoji Picker */}
            <NativeEmojiPicker
              open={showEmojiPicker}
              onClose={closeEmojiPicker}
              onEmojiClick={handleEmojiClick}
              className="absolute bottom-full left-0 z-50 mb-2"
            />

            <div className="flex items-center gap-2 md:gap-1">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={imageUploading}
                className="p-2 rounded-lg hover:bg-sidebar-accent text-primary transition-all min-h-[44px] min-w-[44px] flex items-center justify-center md:min-h-0 md:min-w-0 disabled:opacity-50"
              >
                {imageUploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ImageIcon className="w-5 h-5" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageSelect}
              />
              <button
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className={`p-2 rounded-lg transition-all min-h-[44px] min-w-[44px] flex items-center justify-center md:min-h-0 md:min-w-0 ${
                  showEmojiPicker
                    ? "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600"
                    : "hover:bg-sidebar-accent text-muted-foreground"
                }`}
              >
                <Smile className="w-5 h-5" />
              </button>
            </div>

            <button
              className="px-6 py-2 md:py-2.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base min-h-[44px]"
              disabled={!content.trim() && !previewImage}
              onClick={handlePost}
            >
              Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}