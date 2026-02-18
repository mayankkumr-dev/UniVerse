import { useState, useEffect, useRef } from "react";
import { X, Camera, Linkedin, Globe, Plus, Github, Mail, Loader2, Trash2, ExternalLink, ImageIcon } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { supabase } from "../../lib/supabase";
import { useAuth } from "./AuthProvider";
import { useProfile } from "./ProfileProvider";

interface ProjectData {
  id: string;
  name: string;
  description: string;
  link: string;
  image: string;
}

interface EditProfileProps {
  user: {
    fullName: string;
    username: string;
    bio: string;
    college: string;
    batch: string;
    avatarUrl?: string;
    coverUrl?: string;
    linkedinUrl?: string;
    githubUrl?: string;
    websiteUrl?: string;
    contactEmail?: string;
    skills?: string[];
    societies?: Array<{ name: string; role: string }>;
    projects?: ProjectData[];
  };
  onSave?: (updatedData: any) => void;
}

export function EditProfile({ user, onSave }: EditProfileProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const { user: authUser } = useAuth();
  const { refresh: refreshProfile } = useProfile();

  const [formData, setFormData] = useState({
    fullName: user.fullName,
    username: user.username,
    bio: user.bio,
    college: user.college,
    batch: user.batch,
    avatarUrl: user.avatarUrl || "",
    coverUrl: user.coverUrl || "",
    linkedinUrl: user.linkedinUrl || "",
    githubUrl: user.githubUrl || "",
    websiteUrl: user.websiteUrl || "",
    contactEmail: user.contactEmail || "",
    skills: user.skills || [],
    societies: (user.societies || []).map((s) => ({ ...s })),
    projects: (user.projects || []).map((p) => ({ ...p })),
  });

  const [newSkill, setNewSkill] = useState("");
  const [newSocietyName, setNewSocietyName] = useState("");
  const [newSocietyRole, setNewSocietyRole] = useState("");
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState<ProjectData>({
    id: "", name: "", description: "", link: "", image: "",
  });

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const handleChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  // skills
  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (trimmed && !formData.skills.includes(trimmed)) {
      setFormData({ ...formData, skills: [...formData.skills, trimmed] });
      setNewSkill("");
    }
  };
  const handleRemoveSkill = (s: string) => {
    setFormData({ ...formData, skills: formData.skills.filter((sk) => sk !== s) });
  };

  // societies
  const handleAddSociety = () => {
    const name = newSocietyName.trim();
    const role = newSocietyRole.trim() || "Member";
    if (name) {
      setFormData({ ...formData, societies: [...formData.societies, { name, role }] });
      setNewSocietyName("");
      setNewSocietyRole("");
    }
  };
  const handleRemoveSociety = (idx: number) => {
    setFormData({ ...formData, societies: formData.societies.filter((_, i) => i !== idx) });
  };

  // projects
  const handleAddProject = () => {
    if (!newProject.name.trim()) return;
    setFormData({
      ...formData,
      projects: [...formData.projects, { ...newProject, id: `proj_${Date.now()}` }],
    });
    setNewProject({ id: "", name: "", description: "", link: "", image: "" });
    setShowAddProject(false);
  };
  const handleRemoveProject = (idx: number) => {
    setFormData({ ...formData, projects: formData.projects.filter((_, i) => i !== idx) });
  };

  
  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authUser) return;
    setBannerUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${authUser.id}/banner.${ext}`;
      const { error } = await supabase.storage.from("banners").upload(path, file, { upsert: true });
      if (!error) {
        const { data: urlData } = supabase.storage.from("banners").getPublicUrl(path);
        setFormData((prev) => ({ ...prev, coverUrl: urlData.publicUrl }));
      } else {
        setFormData((prev) => ({ ...prev, coverUrl: URL.createObjectURL(file) }));
      }
    } catch {
      setFormData((prev) => ({ ...prev, coverUrl: URL.createObjectURL(file) }));
    } finally {
      setBannerUploading(false);
      if (bannerInputRef.current) bannerInputRef.current.value = "";
    }
  };

  
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !authUser) return;
    setAvatarUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${authUser.id}/avatar.${ext}`;
      const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
      if (!error) {
        const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
        setFormData((prev) => ({ ...prev, avatarUrl: urlData.publicUrl }));
      } else {
        setFormData((prev) => ({ ...prev, avatarUrl: URL.createObjectURL(file) }));
      }
    } catch {
      setFormData((prev) => ({ ...prev, avatarUrl: URL.createObjectURL(file) }));
    } finally {
      setAvatarUploading(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  
  const handleSave = async () => {
    if (!authUser) return;
    setSaving(true);
    try {
      const updates: Record<string, any> = {
        full_name: formData.fullName,
        username: formData.username,
        bio: formData.bio || null,
        college: formData.college,
        graduation_year: formData.batch ? parseInt(formData.batch) : null,
        avatar_url: formData.avatarUrl || null,
        banner_url: formData.coverUrl || null,
        linkedin_url: formData.linkedinUrl || null,
        github_url: formData.githubUrl || null,
        website_url: formData.websiteUrl || null,
        contact_email: formData.contactEmail || null,
        skills: formData.skills,
        societies: formData.societies,
        projects: formData.projects,
        updated_at: new Date().toISOString(),
      };
      await supabase.from("profiles").update(updates).eq("id", authUser.id);
      await refreshProfile();
      onSave?.(formData);
      setIsOpen(false);
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      fullName: user.fullName,
      username: user.username,
      bio: user.bio,
      college: user.college,
      batch: user.batch,
      avatarUrl: user.avatarUrl || "",
      coverUrl: user.coverUrl || "",
      linkedinUrl: user.linkedinUrl || "",
      githubUrl: user.githubUrl || "",
      websiteUrl: user.websiteUrl || "",
      contactEmail: user.contactEmail || "",
      skills: user.skills || [],
      societies: (user.societies || []).map((s) => ({ ...s })),
      projects: (user.projects || []).map((p) => ({ ...p })),
    });
    setIsOpen(false);
  };

  const bioCharCount = formData.bio.length;
  const bioMaxChars = 150;

  const inputCls =
    "w-full px-4 py-3 bg-sidebar-accent border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all";

  const FormContent = () => (
    <div className="h-full overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background border-b border-border px-4 md:px-6 py-4 flex items-center justify-between">
        <button onClick={handleCancel} className="text-muted-foreground hover:text-foreground transition-colors">
          Cancel
        </button>
        <h2 className="text-lg font-bold">Edit Profile</h2>
        <button
          onClick={handleSave}
          disabled={saving}
          className="text-primary font-bold hover:text-primary/80 transition-colors disabled:opacity-50 flex items-center gap-1.5"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Save
        </button>
      </div>

      <div className="p-4 md:p-6 space-y-8">
        {/* banner + avatar */}
        <div className="space-y-4">
          {/* Banner with upload */}
          <div className="relative h-32 bg-gradient-to-br from-primary via-secondary to-purple-600 rounded-xl overflow-hidden">
            {formData.coverUrl && (
              <img src={formData.coverUrl} alt="Banner" className="w-full h-full object-cover" />
            )}
            <button
              onClick={() => bannerInputRef.current?.click()}
              disabled={bannerUploading}
              className="absolute bottom-3 right-3 px-4 py-2 bg-black/50 hover:bg-black/70 backdrop-blur-sm text-white text-sm rounded-lg transition-all flex items-center gap-2"
            >
              {bannerUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
              Edit Banner
            </button>
            <input ref={bannerInputRef} type="file" accept="image/*" className="hidden" onChange={handleBannerUpload} />
          </div>

          {/* Profile Picture with upload */}
          <div className="flex flex-col items-center -mt-16">
            <Avatar className="w-24 h-24 border-4 border-background">
              <AvatarImage src={formData.avatarUrl} />
              <AvatarFallback className="bg-gradient-to-br from-primary to-secondary text-white text-2xl">
                {formData.fullName.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <button
              onClick={() => avatarInputRef.current?.click()}
              disabled={avatarUploading}
              className="mt-2 text-primary text-sm font-medium hover:text-primary/80 transition-colors flex items-center gap-1"
            >
              {avatarUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              Change Photo
            </button>
            <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>
        </div>

        {/* public info */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Public Information</h3>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Name</label>
            <input type="text" value={formData.fullName} onChange={(e) => handleChange("fullName", e.target.value)} placeholder="Rahul Sharma" className={inputCls} />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Username</label>
            <div className="flex items-center gap-2 px-4 py-3 bg-sidebar-accent border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary/50 transition-all">
              <span className="text-muted-foreground">@</span>
              <input type="text" value={formData.username} onChange={(e) => handleChange("username", e.target.value)} placeholder="username" className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none" />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Bio</label>
            <textarea
              value={formData.bio}
              onChange={(e) => { if (e.target.value.length <= bioMaxChars) handleChange("bio", e.target.value); }}
              placeholder="Tell us about yourself..."
              rows={3}
              className={`${inputCls} resize-none`}
            />
            <div className="flex justify-end">
              <span className={`text-xs ${bioCharCount > bioMaxChars * 0.9 ? "text-yellow-500" : "text-muted-foreground"}`}>
                {bioCharCount}/{bioMaxChars}
              </span>
            </div>
          </div>
        </div>

        {/* academics */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Academic Information</h3>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">College</label>
            <select value={formData.college} onChange={(e) => handleChange("college", e.target.value)} className={`${inputCls} appearance-none cursor-pointer`}>
              <option value="">Select college</option>
              <option value="BPIT">BPIT</option>
              <option value="BVPCOE">BVPCOE</option>
              <option value="GTB4CEC">GTB4CEC</option>
              <option value="GTBIT">GTBIT</option>
              <option value="MAIMS">MAIMS</option>
              <option value="MAIT">MAIT</option>
              <option value="MSIT">MSIT</option>
              <option value="USICT">USICT</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Class of</label>
            <select value={formData.batch} onChange={(e) => handleChange("batch", e.target.value)} className={`${inputCls} appearance-none cursor-pointer`}>
              <option value="">Select year</option>
              {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
        </div>

        {/* links */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Links & Contact</h3>
          {[
            { icon: Linkedin, field: "linkedinUrl", placeholder: "https://linkedin.com/in/username", label: "LinkedIn" },
            { icon: Github, field: "githubUrl", placeholder: "https://github.com/username", label: "GitHub" },
            { icon: Globe, field: "websiteUrl", placeholder: "https://yourportfolio.com", label: "Website / Portfolio" },
            { icon: Mail, field: "contactEmail", placeholder: "you@example.com", label: "Contact Email" },
          ].map(({ icon: Icon, field, placeholder, label }) => (
            <div key={field} className="space-y-2">
              <label className="text-sm font-medium text-foreground">{label}</label>
              <div className="flex items-center gap-3 px-4 py-3 bg-sidebar-accent border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                <Icon className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                <input
                  type={field === "contactEmail" ? "email" : "url"}
                  value={(formData as any)[field]}
                  onChange={(e) => handleChange(field, e.target.value)}
                  placeholder={placeholder}
                  className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
            </div>
          ))}
        </div>

        {// skills}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Skills & Interests</h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddSkill(); } }}
              placeholder="Add a skill..."
              className={`flex-1 ${inputCls}`}
            />
            <button onClick={handleAddSkill} className="px-4 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all flex items-center gap-2">
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.skills.map((skill, i) => (
              <button key={i} onClick={() => handleRemoveSkill(skill)} className="px-3 py-1.5 bg-primary/10 text-primary border border-primary/20 rounded-full text-sm font-medium hover:bg-primary/20 transition-all flex items-center gap-2 group">
                {skill}
                <X className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
          {formData.skills.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No skills added yet. Add your skills above.</p>
          )}
        </div>

        {/* societies */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Societies & Clubs</h3>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newSocietyName}
              onChange={(e) => setNewSocietyName(e.target.value)}
              placeholder="Society name..."
              className={`flex-1 ${inputCls}`}
            />
            <input
              type="text"
              value={newSocietyRole}
              onChange={(e) => setNewSocietyRole(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddSociety(); } }}
              placeholder="Your role (optional)"
              className={`sm:w-40 ${inputCls}`}
            />
            <button onClick={handleAddSociety} className="px-4 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all flex items-center gap-2 justify-center">
              <Plus className="w-5 h-5" />
              <span className="sm:hidden">Add</span>
            </button>
          </div>
          <div className="space-y-2">
            {formData.societies.map((soc, i) => (
              <div key={i} className="flex items-center justify-between gap-3 px-4 py-3 bg-sidebar-accent border border-border rounded-xl">
                <div>
                  <p className="text-sm font-medium text-foreground">{soc.name}</p>
                  <p className="text-xs text-muted-foreground">{soc.role}</p>
                </div>
                <button onClick={() => handleRemoveSociety(i)} className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          {formData.societies.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">No societies added yet.</p>
          )}
        </div>

        {// projects}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Projects</h3>
            {!showAddProject && (
              <button onClick={() => setShowAddProject(true)} className="text-primary text-sm font-medium hover:text-primary/80 flex items-center gap-1">
                <Plus className="w-4 h-4" /> Add Project
              </button>
            )}
          </div>

          {showAddProject && (
            <div className="bg-sidebar-accent border border-border rounded-xl p-4 space-y-3">
              <input
                type="text"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                placeholder="Project title *"
                className={inputCls}
              />
              <textarea
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                placeholder="Short description..."
                rows={2}
                className={`${inputCls} resize-none`}
              />
              <div className="flex items-center gap-3 px-4 py-3 bg-background border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                <ExternalLink className="w-4 h-4 text-muted-foreground" />
                <input
                  type="url"
                  value={newProject.link}
                  onChange={(e) => setNewProject({ ...newProject, link: e.target.value })}
                  placeholder="Project URL (optional)"
                  className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-sm"
                />
              </div>
              <div className="flex items-center gap-3 px-4 py-3 bg-background border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                <ImageIcon className="w-4 h-4 text-muted-foreground" />
                <input
                  type="url"
                  value={newProject.image}
                  onChange={(e) => setNewProject({ ...newProject, image: e.target.value })}
                  placeholder="Image URL (optional)"
                  className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-sm"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={handleAddProject} disabled={!newProject.name.trim()} className="flex-1 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-all text-sm font-medium">
                  Add Project
                </button>
                <button onClick={() => { setShowAddProject(false); setNewProject({ id: "", name: "", description: "", link: "", image: "" }); }} className="px-4 py-2.5 border border-border rounded-xl hover:bg-accent transition-all text-sm">
                  Cancel
                </button>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {formData.projects.map((proj, i) => (
              <div key={proj.id || i} className="flex items-start justify-between gap-3 px-4 py-3 bg-sidebar-accent border border-border rounded-xl">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{proj.name}</p>
                  {proj.description && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{proj.description}</p>}
                  {proj.link && (
                    <a href={proj.link} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline mt-0.5 inline-flex items-center gap-1">
                      <ExternalLink className="w-3 h-3" /> View
                    </a>
                  )}
                </div>
                <button onClick={() => handleRemoveProject(i)} className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          {formData.projects.length === 0 && !showAddProject && (
            <p className="text-sm text-muted-foreground text-center py-4">No projects added yet.</p>
          )}
        </div>
      </div>
    </div>
  );

  // Mobile: Full-screen view
  if (!isDesktop && isOpen) {
    return (
      <div className="fixed inset-0 z-50 bg-background">
        <FormContent />
      </div>
    );
  }

  // Desktop: Centered modal
  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="px-6 py-3 rounded-xl border border-border hover:border-primary hover:text-primary transition-all min-h-[48px]"
      >
        Edit Profile
      </button>

      {isOpen && isDesktop && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleCancel} />
          <div
            className="relative z-10 bg-background border border-border rounded-2xl shadow-2xl overflow-hidden"
            style={{ width: "600px", maxHeight: "90vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            <FormContent />
          </div>
        </div>
      )}
    </>
  );
}