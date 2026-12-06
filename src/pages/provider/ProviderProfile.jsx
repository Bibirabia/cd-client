import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FileText, Trash2, Upload, AlertCircle, Clock, BadgeCheck } from "lucide-react";
import api, { errMsg, formatDate, getMeta, openDocument } from "../../api";
import { PageHeader, PageLoader, Spinner, StatusBadge, ConfirmModal } from "../../components/ui";

export default function ProviderProfile() {
  const [meta, setMeta] = useState({ categories: [], areas: [] });
  const [profile, setProfile] = useState(undefined); // undefined = loading, null = not created yet
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [docName, setDocName] = useState("");
  const [file, setFile] = useState(null);
  const [removeId, setRemoveId] = useState("");
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const load = useCallback(() => {
    api.get("/providers/me/profile").then((r) => {
      setProfile(r.data.data);
      if (r.data.data) reset(r.data.data);
    }).catch((e) => { toast.error(errMsg(e)); setProfile(null); });
  }, [reset]);

  useEffect(() => { getMeta().then(setMeta).catch(() => {}); load(); }, [load]);

  const onSave = async (form) => {
    setSaving(true);
    try {
      const body = { ...form, experience: Number(form.experience), price: Number(form.price) };
      const { data } = await api.put("/providers/me/profile", body);
      toast.success(data.message);
      setProfile(data.data);
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setSaving(false);
    }
  };

  const onUpload = async (e) => {
    e.preventDefault();
    if (!file) return toast.error("Choose a PDF, JPG or PNG file first");
    const fd = new FormData();
    fd.append("document", file);
    fd.append("name", docName || file.name);
    setUploading(true);
    try {
      const { data } = await api.post("/providers/me/documents", fd);
      toast.success(data.message);
      setProfile(data.data);
      setFile(null);
      setDocName("");
      e.target.reset();
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setUploading(false);
    }
  };

  const removeDoc = async () => {
    try {
      const { data } = await api.delete(`/providers/me/documents/${removeId}`);
      setProfile(data.data);
      toast.success("Document removed");
    } catch (e) {
      toast.error(errMsg(e));
    } finally {
      setRemoveId("");
    }
  };

  // Wait for the dropdown options too, so saved values are selected correctly.
  if (profile === undefined || meta.categories.length === 0) return <PageLoader label="Loading your profile..." />;

  const banner = !profile
    ? { icon: AlertCircle, cls: "bg-amber-50 text-amber-900 ring-amber-200", text: "Complete your profile and upload documents. Customers can book you only after an admin approves your account." }
    : profile.status === "Approved"
    ? { icon: BadgeCheck, cls: "bg-brand-50 text-brand-900 ring-brand-200", text: "You are verified. Customers can find and book you." }
    : profile.status === "Rejected"
    ? { icon: AlertCircle, cls: "bg-red-50 text-red-900 ring-red-200", text: `Your application was rejected: ${profile.rejectionReason}. Update your details or documents to send it for review again.` }
    : { icon: Clock, cls: "bg-amber-50 text-amber-900 ring-amber-200", text: "Your application is pending. An admin is reviewing your documents." };

  return (
    <>
      <PageHeader title="Profile and documents" subtitle="Tell customers what you offer and prove who you are."
        action={profile && <StatusBadge status={profile.status} />} />

      <div className={`mb-6 flex items-start gap-3 rounded-xl p-4 text-sm font-medium ring-1 ring-inset ${banner.cls}`}>
        <banner.icon className="mt-0.5 h-5 w-5 shrink-0" /> <p>{banner.text}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <form onSubmit={handleSubmit(onSave)} className="card space-y-4 p-6" noValidate>
          <h2 className="text-lg font-bold">Service details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="category">Service category</label>
              <select id="category" className="input" defaultValue="" {...register("category", { required: "Choose your service" })}>
                <option value="" disabled>Select category</option>
                {meta.categories.map((c) => <option key={c}>{c}</option>)}
              </select>
              {errors.category && <p className="field-error">{errors.category.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="area">Service area</label>
              <select id="area" className="input" defaultValue="" {...register("area", { required: "Choose your area" })}>
                <option value="" disabled>Select area</option>
                {meta.areas.map((a) => <option key={a}>{a}</option>)}
              </select>
              {errors.area && <p className="field-error">{errors.area.message}</p>}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="description">About your service</label>
            <textarea id="description" rows={4} maxLength={500} className="input" placeholder="What you do, tools you use, how fast you respond"
              {...register("description", { required: "Describe your service", minLength: { value: 20, message: "Write at least 20 characters" } })} />
            {errors.description && <p className="field-error">{errors.description.message}</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="label" htmlFor="experience">Experience (years)</label>
              <input id="experience" type="number" min="0" max="60" className="input" {...register("experience", { required: "Required", min: { value: 0, message: "Cannot be negative" } })} />
              {errors.experience && <p className="field-error">{errors.experience.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="price">Price per visit (Rs.)</label>
              <input id="price" type="number" min="100" className="input" {...register("price", { required: "Required", min: { value: 100, message: "At least Rs. 100" } })} />
              {errors.price && <p className="field-error">{errors.price.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="phone">Contact number</label>
              <input id="phone" className="input" placeholder="03001234567" {...register("phone", { required: "Required", pattern: { value: /^(\+92|0)3\d{9}$/, message: "Use 03001234567" } })} />
              {errors.phone && <p className="field-error">{errors.phone.message}</p>}
            </div>
          </div>
          <button className="btn btn-primary" disabled={saving}>{saving && <Spinner className="h-4 w-4" />} Save profile</button>
        </form>

        <div className="card h-fit p-6">
          <h2 className="text-lg font-bold">Verification documents</h2>
          <p className="mt-1 text-sm text-slate-500">Upload your CNIC and any skill certificate. PDF, JPG or PNG, up to 2 MB each.</p>

          <ul className="mt-4 space-y-2">
            {profile?.documents?.map((d) => (
              <li key={d._id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <FileText className="h-5 w-5 shrink-0 text-brand-600" />
                <div className="min-w-0 flex-1">
                  <button type="button" onClick={() => openDocument(d.url)} className="block max-w-full truncate text-left text-sm font-bold text-brand-950 hover:text-brand-700">{d.name}</button>
                  <p className="text-xs text-slate-500">Uploaded {formatDate(d.uploadedAt)}</p>
                </div>
                {profile.status !== "Approved" && <button type="button" className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => setRemoveId(d._id)} aria-label={`Remove ${d.name}`}><Trash2 className="h-4 w-4" /></button>}
              </li>
            ))}
            {profile && profile.documents.length === 0 && <li className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-sm text-slate-500">No documents uploaded yet.</li>}
          </ul>

          {profile ? (
            <form onSubmit={onUpload} className="mt-4 space-y-3">
              <input className="input" placeholder="Document name (e.g. CNIC front)" value={docName} onChange={(e) => setDocName(e.target.value)} maxLength={80} aria-label="Document name" />
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0] || null)} aria-label="Choose file"
                className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-brand-700 hover:file:bg-brand-100" />
              <button className="btn btn-primary w-full" disabled={uploading || !file}>{uploading ? <Spinner className="h-4 w-4" /> : <Upload className="h-4 w-4" />} Upload document</button>
            </form>
          ) : <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Save your service details first, then upload documents.</p>}
        </div>
      </div>

      <ConfirmModal open={!!removeId} danger title="Remove this document?" message="You can upload it again later." confirmText="Remove document" onCancel={() => setRemoveId("")} onConfirm={removeDoc} />
    </>
  );
}
