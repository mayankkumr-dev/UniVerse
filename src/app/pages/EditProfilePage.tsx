import { useState, useRef } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft, Camera, Linkedin, Github, Globe, Mail, Plus, X,
  Loader2, Trash2, ExternalLink, ImageIcon, Instagram, Briefcase,
} from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { supabase } from "../../lib/supabase";
import { useAuth } from "../components/AuthProvider";
import { useProfile, Profile } from "../components/ProfileProvider";

interface ProjectData {
  id: string;
  name: string;
  description: string;
  link: string;
  image: string;
}

interface ExperienceData {
  id: string;
  title: string;
  company: string;
  duration: string;
}

export default function EditProfilePage() {
  const { profile, refresh: refreshProfile } = useProfile();
  const { user: authUser } = useAuth();
  const navigate = useNavigate();

  const [saving, setSaving] = useState(false);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    fullName: profile?.full_name || "",
    username: profile?.username || "",
    bio: profile?.bio || "",
    college: profile?.college || "",
    batch: profile?.graduation_year?.toString() || "",
    avatarUrl: profile?.avatar_url || "",
    coverUrl: profile?.banner_url || "",
    linkedinUrl: profile?.linkedin_url || "",
    githubUrl: profile?.github_url || "",
    websiteUrl: profile?.website_url || "",
    contactEmail: profile?.contact_email || profile?.email || "",
    instagramUrl: (profile as any)?.instagram_url || "",
    skills: (profile?.skills as string[]) || [],
    societies: (profile?.societies as Array<{ name: string; role: string }>) || [],
    projects: (profile?.projects as ProjectData[]) || [],
    experiences: ((profile as any)?.experiences as ExperienceData[]) || [],
  });

  const [newSkill, setNewSkill] = useState("");
  const [newSocietyName, setNewSocietyName] = useState("");
  const [newSocietyRole, setNewSocietyRole] = useState("");
  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState<ProjectData>({ id: "", name: "", description: "", link: "", image: "" });
  const [showAddExperience, setShowAddExperience] = useState(false);
  const [newExperience, setNewExperience] = useState<ExperienceData>({ id: "", title: "", company: "", duration: "" });

  const handleChange = (field: string, value: string) => setFormData((f) => ({ ...f, [field]: value }));

  // skills
  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (trimmed && !formData.skills.includes(trimmed)) {
      setFormData((f) => ({ ...f, skills: [...f.skills, trimmed] }));
      setNewSkill("");
    }
  };
  const handleRemoveSkill = (s: string) => setFormData((f) => ({ ...f, skills: f.skills.filter((sk) => sk !== s) }));

  // societies
  const handleAddSociety = () => {
    const name = newSocietyName.trim();
    const role = newSocietyRole.trim() || "Member";
    if (name) {
      setFormData((f) => ({ ...f, societies: [...f.societies, { name, role }] }));
      setNewSocietyName("");
      setNewSocietyRole("");
    }
  };
  const handleRemoveSociety = (idx: number) => setFormData((f) => ({ ...f, societies: f.societies.filter((_, i) => i !== idx) }));

  // projects
  const handleAddProject = () => {
    if (!newProject.name.trim()) return;
    setFormData((f) => ({ ...f, projects: [...f.projects, { ...newProject, id: `proj_${Date.now()}` }] }));
    setNewProject({ id: "", name: "", description: "", link: "", image: "" });
    setShowAddProject(false);
  };
  const handleRemoveProject = (idx: number) => setFormData((f) => ({ ...f, projects: f.projects.filter((_, i) => i !== idx) }));

  // experiences
  const handleAddExperience = () => {
    if (!newExperience.title.trim() || !newExperience.company.trim()) return;
    setFormData((f) => ({ ...f, experiences: [...f.experiences, { ...newExperience, id: `exp_${Date.now()}` }] }));
    setNewExperience({ id: "", title: "", company: "", duration: "" });
    setShowAddExperience(false);
  };
  const handleRemoveExperience = (idx: number) => setFormData((f) => ({ ...f, experiences: f.experiences.filter((_, i) => i !== idx) }));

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
        setFormData((f) => ({ ...f, coverUrl: urlData.publicUrl }));
      } else {
        setFormData((f) => ({ ...f, coverUrl: URL.createObjectURL(file) }));
      }
    } catch {
      setFormData((f) => ({ ...f, coverUrl: URL.createObjectURL(file) }));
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
        setFormData((f) => ({ ...f, avatarUrl: urlData.publicUrl }));
      } else {
        setFormData((f) => ({ ...f, avatarUrl: URL.createObjectURL(file) }));
      }
    } catch {
      setFormData((f) => ({ ...f, avatarUrl: URL.createObjectURL(file) }));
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
      navigate("/profile");
    } catch (err) {
      console.error("Failed to save profile:", err);
    } finally {
      setSaving(false);
    }
  };

  const bioCharCount = formData.bio.length;
  const bioMaxChars = 150;
  const inputCls =
    "w-full px-4 py-3 bg-sidebar-accent border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all text-sm";

  return (
    <div className="pb-24 md:pb-6">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-md border-b border-border px-4 md:px-6 py-4 flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span className="text-sm font-medium hidden sm:inline">Back</span>
        </button>
        <h2 className="text-lg font-bold text-foreground">Edit Profile</h2>
        <button
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 transition-all"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          Save
        </button>
      </div>

      <div className="max-w-2xl mx-auto p-4 md:p-6 space-y-8">
        {/* banner + avatar */}
        <div className="space-y-4">
          {/* Banner */}
          <div className="relative h-36 bg-gradient-to-br from-primary via-secondary to-purple-600 rounded-2xl overflow-hidden">
            {formData.coverUrl && <img src={formData.coverUrl} alt="Banner" className="w-full h-full object-cover" />}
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

          {/* Avatar */}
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
              {avatarUploading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Change Photo
            </button>
            <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
          </div>
        </div>

        {/* basic info */}
        <section className="space-y-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Basic Information</h3>
          <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Name</label>
              <input type="text" value={formData.fullName} onChange={(e) => handleChange("fullName", e.target.value)} placeholder="Your full name" className={inputCls} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Username</label>
              <div className="flex items-center gap-2 px-4 py-3 bg-sidebar-accent border border-border rounded-xl opacity-70">
                <span className="text-muted-foreground">@</span>
                <span className="text-foreground text-sm">{formData.username}</span>
              </div>
              <p className="text-[10px] text-muted-foreground">Username cannot be changed.</p>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Bio</label>
              <textarea
                value={formData.bio}
                onChange={(e) => { if (e.target.value.length <= bioMaxChars) handleChange("bio", e.target.value); }}
                placeholder="Tell us about yourself…"
                rows={3}
                className={`${inputCls} resize-none`}
              />
              <div className="flex justify-end">
                <span className={`text-[10px] ${bioCharCount > bioMaxChars * 0.9 ? "text-yellow-500" : "text-muted-foreground"}`}>
                  {bioCharCount}/{bioMaxChars}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* academics */}
        <section className="space-y-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Academics</h3>
          <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">College</label>
              <select value={formData.college} onChange={(e) => handleChange("college", e.target.value)} className={`${inputCls} appearance-none cursor-pointer`}>
                <option value="">Select college</option>
                {["BPIT", "BVPCOE", "GTB4CEC", "GTBIT", "MAIMS", "MAIT", "MSIT", "USICT"].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Graduation Year</label>
              <select value={formData.batch} onChange={(e) => handleChange("batch", e.target.value)} className={`${inputCls} appearance-none cursor-pointer`}>
                <option value="">Select year</option>
                {[2025, 2026, 2027, 2028, 2029, 2030].map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* social links */}
        <section className="space-y-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Social Links</h3>
          <div className="bg-card border border-border rounded-2xl p-4 space-y-4">
            {[
              { icon: Linkedin, field: "linkedinUrl", placeholder: "https://linkedin.com/in/username", label: "LinkedIn" },
              { icon: Github, field: "githubUrl", placeholder: "https://github.com/username", label: "GitHub" },
              { icon: Globe, field: "websiteUrl", placeholder: "https://yourportfolio.com", label: "Portfolio Website" },
              { icon: Instagram, field: "instagramUrl", placeholder: "https://instagram.com/username", label: "Instagram" },
              { icon: Mail, field: "contactEmail", placeholder: "you@example.com", label: "Contact Email" },
            ].map(({ icon: Icon, field, placeholder, label }) => (
              <div key={field} className="space-y-1.5">
                <label className="text-sm font-medium text-foreground">{label}</label>
                <div className="flex items-center gap-3 px-4 py-3 bg-sidebar-accent border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                  <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                  <input
                    type={field === "contactEmail" ? "email" : "url"}
                    value={(formData as any)[field]}
                    onChange={(e) => handleChange(field, e.target.value)}
                    placeholder={placeholder}
                    className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-sm"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* skills */}
        <section className="space-y-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Skills</h3>
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddSkill(); } }}
                placeholder="Add a skill…"
                className={`flex-1 ${inputCls}`}
              />
              <button onClick={handleAddSkill} className="px-4 py-3 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all">
                <Plus className="w-5 h-5" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.skills.map((skill) => (
                <button key={skill} onClick={() => handleRemoveSkill(skill)} className="px-3 py-1.5 bg-primary/10 text-primary border border-primary/20 rounded-full text-xs font-medium hover:bg-primary/20 transition-all flex items-center gap-1.5 group">
                  {skill}
                  <X className="w-3 h-3 opacity-60 group-hover:opacity-100" />
                </button>
              ))}
              {formData.skills.length === 0 && <p className="text-xs text-muted-foreground py-2">No skills added yet.</p>}
            </div>
          </div>
        </section>

        {/* projects */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Projects</h3>
            {!showAddProject && (
              <button onClick={() => setShowAddProject(true)} className="text-primary text-xs font-medium hover:text-primary/80 flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Add New Project
              </button>
            )}
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            {showAddProject && (
              <div className="bg-sidebar-accent border border-border rounded-xl p-4 space-y-3">
                <input type="text" value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} placeholder="Project title *" className={inputCls} />
                <textarea value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} placeholder="Short description…" rows={2} className={`${inputCls} resize-none`} />
                <div className="flex items-center gap-3 px-4 py-3 bg-background border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                  <ExternalLink className="w-4 h-4 text-muted-foreground" />
                  <input type="url" value={newProject.link} onChange={(e) => setNewProject({ ...newProject, link: e.target.value })} placeholder="Project URL (optional)" className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-sm" />
                </div>
                <div className="flex items-center gap-3 px-4 py-3 bg-background border border-border rounded-xl focus-within:ring-2 focus-within:ring-primary/50 transition-all">
                  <ImageIcon className="w-4 h-4 text-muted-foreground" />
                  <input type="url" value={newProject.image} onChange={(e) => setNewProject({ ...newProject, image: e.target.value })} placeholder="Image URL (optional)" className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none text-sm" />
                </div>
                <div className="flex gap-2">
                  <button onClick={handleAddProject} disabled={!newProject.name.trim()} className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-all text-sm font-medium">Add</button>
                  <button onClick={() => { setShowAddProject(false); setNewProject({ id: "", name: "", description: "", link: "", image: "" }); }} className="px-4 py-2.5 border border-border rounded-xl hover:bg-accent transition-all text-sm">Cancel</button>
                </div>
              </div>
            )}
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
            {formData.projects.length === 0 && !showAddProject && <p className="text-xs text-muted-foreground py-2 text-center">No projects added yet.</p>}
          </div>
        </section>

        {/* experiences */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Experiences</h3>
            {!showAddExperience && (
              <button onClick={() => setShowAddExperience(true)} className="text-primary text-xs font-medium hover:text-primary/80 flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Add Experience
              </button>
            )}
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
            {showAddExperience && (
              <div className="bg-sidebar-accent border border-border rounded-xl p-4 space-y-3">
                <input type="text" value={newExperience.title} onChange={(e) => setNewExperience({ ...newExperience, title: e.target.value })} placeholder="Role / Title *" className={inputCls} />
                <input type="text" value={newExperience.company} onChange={(e) => setNewExperience({ ...newExperience, company: e.target.value })} placeholder="Company / Organization *" className={inputCls} />
                <input type="text" value={newExperience.duration} onChange={(e) => setNewExperience({ ...newExperience, duration: e.target.value })} placeholder="Duration (e.g. Jun 2025 – Aug 2025)" className={inputCls} />
                <div className="flex gap-2">
                  <button onClick={handleAddExperience} disabled={!newExperience.title.trim() || !newExperience.company.trim()} className="flex-1 py-2.5 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 disabled:opacity-50 transition-all text-sm font-medium">Add</button>
                  <button onClick={() => { setShowAddExperience(false); setNewExperience({ id: "", title: "", company: "", duration: "" }); }} className="px-4 py-2.5 border border-border rounded-xl hover:bg-accent transition-all text-sm">Cancel</button>
                </div>
              </div>
            )}
            {formData.experiences.map((exp, i) => (
              <div key={exp.id || i} className="flex items-start justify-between gap-3 px-4 py-3 bg-sidebar-accent border border-border rounded-xl">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Briefcase className="w-4 h-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{exp.title}</p>
                    <p className="text-xs text-muted-foreground">{exp.company}</p>
                    {exp.duration && <p className="text-[10px] text-muted-foreground mt-0.5">{exp.duration}</p>}
                  </div>
                </div>
                <button onClick={() => handleRemoveExperience(i)} className="p-1.5 text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {formData.experiences.length === 0 && !showAddExperience && <p className="text-xs text-muted-foreground py-2 text-center">No experiences added yet.</p>}
          </div>
        </section>

        {/* Bottom Save */}
        <div className="flex gap-3 pt-2 pb-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 h-12 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Changes
          </button>
          <button
            onClick={() => navigate(-1)}
            className="px-6 h-12 rounded-2xl border border-border text-sm font-medium text-muted-foreground hover:bg-accent transition-all"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
