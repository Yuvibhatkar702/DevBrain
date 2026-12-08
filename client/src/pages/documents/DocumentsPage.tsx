import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import {
  Download,
  Eye,
  FileText,
  FolderOpen,
  MoreVertical,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useDialog } from '@/contexts/DialogContext';
import { Button, Input } from '@/components/ui';
import { categoryNameLimit, documentTitleLimit } from '../../../../shared/types/documentCategories';
import DocumentPreview from './DocumentPreview';

type StudentFile = {
  _id: string;
  name: string;
  title?: string;
  size: number;
  category?: string;
  createdAt: string;
};

type PendingFile = {
  file: File;
  title: string;
  id: string;
};

function formatFileSize(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb >= 10 ? Math.round(mb) : mb.toFixed(1)} MB`;
}

function FolderGraphic({ active }: { active?: boolean }) {
  return (
    <svg
      viewBox="0 0 40 32"
      className="h-8 w-10 shrink-0"
      aria-hidden="true"
    >
      <path
        d="M3 5.5C3 3.567 4.567 2 6.5 2H14.2c1.1 0 2.13.52 2.79 1.4L18.5 5.4c.38.5.97.8 1.6.8H34c1.657 0 3 1.343 3 3v4H3V5.5z"
        className={active ? 'fill-primary/70' : 'fill-muted-foreground/45'}
      />
      <rect
        x="2"
        y="7.5"
        width="36"
        height="22.5"
        rx="4"
        className={active ? 'fill-primary' : 'fill-slate-800 dark:fill-slate-200'}
      />
      <rect
        x="15"
        y="15"
        width="10"
        height="2.5"
        rx="1.25"
        className={active ? 'fill-primary-foreground/85' : 'fill-slate-400 dark:fill-slate-600'}
      />
    </svg>
  );
}

export default function DocumentsPage() {
  const { user } = useAuth();
  const { showConfirm } = useDialog();
  const queries = useQueryClient();
  const key = ['documents', user?._id || user?.id];
  const picker = useRef<HTMLInputElement>(null);

  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [composer, setComposer] = useState(false);
  const [category, setCategory] = useState('');
  const [pending, setPending] = useState<PendingFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [viewDoc, setViewDoc] = useState<StudentFile | null>(null);
  const [editing, setEditing] = useState<{ id: string; title: string; category: string } | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const { data: allDocs = [], isLoading, isError, refetch } = useQuery<StudentFile[]>({
    queryKey: key,
    queryFn: async () => (await api.get('/documents')).data || [],
  });

  useEffect(() => {
    if (!openMenuId) return;
    const handleOutside = () => setOpenMenuId(null);
    window.addEventListener('click', handleOutside);
    return () => window.removeEventListener('click', handleOutside);
  }, [openMenuId]);

  const folderList = useMemo(() => {
    const map = new Map<string, { name: string; count: number; totalSize: number }>();
    for (const doc of allDocs) {
      const folderName = doc.category?.trim() || 'General';
      const current = map.get(folderName) || { name: folderName, count: 0, totalSize: 0 };
      current.count += 1;
      current.totalSize += doc.size || 0;
      map.set(folderName, current);
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [allDocs]);

  const activeFolder =
    selectedFolder && folderList.some((f) => f.name === selectedFolder)
      ? selectedFolder
      : null;

  const recentFiles = useMemo(() => {
    return [...allDocs]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 3);
  }, [allDocs]);

  const visibleFiles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return [...allDocs]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .filter((doc) => {
        const folderName = doc.category?.trim() || 'General';
        if (activeFolder && folderName !== activeFolder) return false;
        if (!query) return true;
        return (
          (doc.title || '').toLowerCase().includes(query) ||
          doc.name.toLowerCase().includes(query) ||
          folderName.toLowerCase().includes(query)
        );
      });
  }, [allDocs, activeFolder, search]);

  const uploaderName = user?.name?.trim() || 'You';
  const uploaderInitial = uploaderName.charAt(0).toUpperCase();

  function cacheDocument(doc: StudentFile) {
    queries.setQueryData<StudentFile[]>(key, (old) => [
      doc,
      ...(old ?? []).filter((item) => item._id !== doc._id),
    ]);
  }

  function chooseFiles(list: File[]) {
    const additions: PendingFile[] = [];
    for (const file of list) {
      if (!file.size || file.size > 15 * 1024 * 1024) {
        toast.error(`${file.name} must be non-empty and 15 MB or smaller.`);
      } else {
        additions.push({ file, id: crypto.randomUUID(), title: file.name });
      }
    }
    setPending((items) => [...items, ...additions]);
  }

  async function upload() {
    const destination = category.trim();
    if (!destination || !pending.length || busy) return;
    setBusy(true);
    let last: StudentFile | undefined;
    let succeeded = 0;

    try {
      for (const item of pending) {
        const form = new FormData();
        form.append('category', destination);
        form.append('name', item.file.name);
        form.append('title', item.title.trim());
        form.append('file', item.file);
        try {
          const doc: StudentFile = (
            await api.post('/documents', form, {
              headers: { 'Content-Type': 'multipart/form-data' },
            })
          ).data;
          cacheDocument(doc);
          last = doc;
          succeeded += 1;
          setPending((items) => items.filter((other) => other.id !== item.id));
        } catch {
          toast.error(`Could not save ${item.file.name}. Please retry.`);
        }
      }

      if (last) {
        setSelectedFolder(destination);
        toast.success(`Saved to ${destination}`);
      }
      if (succeeded === pending.length) {
        setComposer(false);
        setPending([]);
      }
    } finally {
      setBusy(false);
    }
  }

  async function saveDetails(doc: StudentFile) {
    if (!editing || busy) return;
    setBusy(true);
    try {
      const { data } = await api.patch(`/documents/${doc._id}`, {
        title: editing.title.trim(),
        category: editing.category.trim(),
      });
      const updated = { ...doc, ...data };
      cacheDocument(updated);
      setViewDoc(updated);
      setEditing(null);
      toast.success('Document updated');
    } catch {
      toast.error('Could not save document details.');
    } finally {
      setBusy(false);
    }
  }

  async function download(doc: StudentFile) {
    try {
      const blob = await api.get<Blob, Blob>(`/documents/${doc._id}/download`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = doc.name;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch {
      toast.error(`Could not download ${doc.name}`);
    }
  }

  async function remove(doc: StudentFile) {
    const confirmed = await showConfirm({
      title: 'Delete document?',
      message: doc.title || doc.name,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await api.delete(`/documents/${doc._id}`);
      await queries.invalidateQueries({ queryKey: key });
      if (viewDoc?._id === doc._id) {
        setViewDoc(null);
        setEditing(null);
      }
      toast.success('Document deleted');
    } catch {
      toast.error('Could not delete document.');
    }
  }

  const uploadModal = composer ? (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={() => {
        if (!busy) {
          setComposer(false);
          setPending([]);
        }
      }}
    >
      <form
        className="w-full max-w-lg space-y-4 rounded-2xl border border-border bg-card p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          void upload();
        }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-foreground">New file / Folder</h2>
            <p className="text-xs text-muted-foreground">Upload files into an existing or new folder</p>
          </div>
          <button
            type="button"
            aria-label="Close upload form"
            disabled={busy}
            onClick={() => {
              setComposer(false);
              setPending([]);
            }}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X size={18} />
          </button>
        </div>

        <label className="block space-y-1.5 text-xs font-medium text-foreground">
          <span>Folder name</span>
          <Input
            list="student-folders"
            placeholder="e.g. DSA Notes, Assignments, Certificates"
            required
            maxLength={categoryNameLimit}
            disabled={busy}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
        </label>

        <input
          type="file"
          multiple
          hidden
          ref={picker}
          onChange={(e) => {
            chooseFiles(Array.from(e.target.files || []));
            e.target.value = '';
          }}
        />

        <button
          type="button"
          disabled={busy}
          onClick={() => picker.current?.click()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-4 text-sm font-medium text-primary transition-colors hover:bg-primary/10 cursor-pointer"
        >
          <Upload size={17} />
          <span>Choose files</span>
          <span className="text-xs font-normal text-muted-foreground">(max 15 MB each)</span>
        </button>

        {pending.length > 0 && (
          <div className="max-h-52 space-y-2.5 overflow-y-auto pr-1">
            {pending.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2 rounded-xl border border-border bg-background/60 p-2.5"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <Input
                    value={item.title}
                    maxLength={documentTitleLimit}
                    required
                    disabled={busy}
                    onChange={(e) =>
                      setPending((items) =>
                        items.map((row) =>
                          row.id === item.id ? { ...row, title: e.target.value } : row
                        )
                      )
                    }
                  />
                  <p className="truncate text-[11px] text-muted-foreground">
                    {item.file.name} · {formatFileSize(item.file.size)}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Remove ${item.file.name}`}
                  disabled={busy}
                  onClick={() => setPending((items) => items.filter((row) => row.id !== item.id))}
                  className="mt-1 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <X size={15} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => {
              setComposer(false);
              setPending([]);
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={
              busy ||
              !pending.length ||
              !category.trim() ||
              pending.some((item) => !item.title.trim())
            }
          >
            {busy ? 'Uploading…' : 'Save documents'}
          </Button>
        </div>
      </form>
    </div>
  ) : null;

  const previewModal = viewDoc ? (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={() => {
        setViewDoc(null);
        setEditing(null);
      }}
    >
      <section
        aria-label="Document preview"
        className="flex max-h-[90dvh] w-full max-w-4xl flex-col gap-4 overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
          <div className="mr-auto min-w-0">
            <h3 className="truncate text-base font-semibold text-foreground">
              {viewDoc.title || viewDoc.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              {viewDoc.category || 'General'} · {formatFileSize(viewDoc.size)} ·{' '}
              {format(new Date(viewDoc.createdAt), 'dd.MM.yyyy')}
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => download(viewDoc)}>
            <Download size={14} /> Download
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              setEditing(
                editing?.id === viewDoc._id
                  ? null
                  : {
                      id: viewDoc._id,
                      title: viewDoc.title || viewDoc.name,
                      category: viewDoc.category || 'General',
                    }
              )
            }
          >
            <Pencil size={14} /> Edit details
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-label="Delete document"
            onClick={() => remove(viewDoc)}
          >
            <Trash2 size={15} className="text-destructive" />
          </Button>
          <button
            type="button"
            aria-label="Close preview"
            onClick={() => {
              setViewDoc(null);
              setEditing(null);
            }}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X size={17} />
          </button>
        </div>

        {editing?.id === viewDoc._id && (
          <form
            className="grid gap-3 rounded-xl border border-border bg-muted/40 p-3.5 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              void saveDetails(viewDoc);
            }}
          >
            <label className="block space-y-1 text-xs font-medium">
              <span>Document name</span>
              <Input
                required
                maxLength={documentTitleLimit}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              />
            </label>
            <label className="block space-y-1 text-xs font-medium">
              <span>Folder name</span>
              <Input
                required
                list="student-folders"
                maxLength={categoryNameLimit}
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              />
            </label>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <Button size="sm" variant="ghost" type="button" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button
                size="sm"
                type="submit"
                disabled={busy || !editing.title.trim() || !editing.category.trim()}
              >
                Save changes
              </Button>
            </div>
          </form>
        )}

        <DocumentPreview key={viewDoc._id} id={viewDoc._id} name={viewDoc.name} />
      </section>
    </div>
  ) : null;

  return (
    <section className="mx-auto w-full max-w-6xl space-y-7 px-4 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Documents</h1>
      </header>

      {/* Primary Action + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            setCategory(activeFolder || '');
            setComposer(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-xs transition-opacity hover:opacity-90 cursor-pointer"
        >
          <Plus size={15} />
          <span>New file / Folder</span>
        </button>

        {allDocs.length > 0 && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Search documents"
              placeholder="Search files..."
              className="h-9 pl-8 text-xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        )}
      </div>

      <datalist id="student-folders">
        {folderList.map((f) => (
          <option key={f.name} value={f.name} />
        ))}
      </datalist>

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-muted/60" />
            ))}
          </div>
          <div className="h-56 animate-pulse rounded-xl bg-muted/40" />
        </div>
      ) : isError ? (
        <div className="rounded-xl border border-border bg-card p-6 text-center">
          <p className="text-sm text-muted-foreground">Could not load your documents.</p>
          <Button size="sm" className="mt-3" onClick={() => refetch()}>
            Retry
          </Button>
        </div>
      ) : allDocs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
          <FolderOpen className="mx-auto mb-3 h-8 w-8 text-primary/80" />
          <h2 className="text-base font-semibold text-foreground">No documents uploaded yet</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Click <strong>New file / Folder</strong> above to organize your study files into folders.
          </p>
        </div>
      ) : (
        <>
          {/* Folders */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">Folders</h2>
              {activeFolder && (
                <button
                  type="button"
                  onClick={() => setSelectedFolder(null)}
                  className="text-xs font-medium text-primary hover:underline cursor-pointer"
                >
                  Show all folders
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {folderList.map((folder) => {
                const isActive = activeFolder === folder.name;
                return (
                  <button
                    key={folder.name}
                    type="button"
                    onClick={() =>
                      setSelectedFolder((prev) => (prev === folder.name ? null : folder.name))
                    }
                    className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'border-primary/40 bg-primary/12'
                        : 'border-border/70 bg-muted/35 hover:bg-muted/65'
                    }`}
                  >
                    <FolderGraphic active={isActive} />
                    <span className="mt-3 w-full truncate text-sm font-semibold text-foreground">
                      {folder.name}
                    </span>
                    <span className="mt-0.5 text-xs text-muted-foreground">
                      {folder.count} {folder.count === 1 ? 'File' : 'Files'} ·{' '}
                      {formatFileSize(folder.totalSize)}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Recent files */}
          <section className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Recent files</h2>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {recentFiles.map((doc) => (
                <button
                  key={doc._id}
                  type="button"
                  onClick={() => {
                    setViewDoc(doc);
                    setEditing(null);
                  }}
                  className="flex items-center gap-3 rounded-xl border border-border bg-card p-3.5 text-left transition-colors hover:border-primary/40 cursor-pointer"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-muted/60 text-foreground/80">
                    <FileText size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">
                      {doc.title || doc.name}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {format(new Date(doc.createdAt), 'dd.MM.yyyy')} · {formatFileSize(doc.size)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* All Files */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-foreground">All Files</h2>
                {activeFolder && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
                    {activeFolder}
                    <button
                      type="button"
                      onClick={() => setSelectedFolder(null)}
                      aria-label="Clear folder filter"
                      className="hover:text-foreground"
                    >
                      <X size={11} />
                    </button>
                  </span>
                )}
              </div>
              <span className="text-xs text-muted-foreground">
                {visibleFiles.length} {visibleFiles.length === 1 ? 'file' : 'files'}
              </span>
            </div>

            <div className="overflow-visible rounded-xl border border-border bg-card">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs font-semibold text-foreground">
                      <th className="px-4 py-3.5">Name</th>
                      <th className="px-4 py-3.5">Uploaded Date</th>
                      <th className="px-4 py-3.5">Uploaded By</th>
                      <th className="px-4 py-3.5 text-right">More Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {visibleFiles.length === 0 ? (
                      <tr>
                        <td
                          colSpan={4}
                          className="px-4 py-8 text-center text-xs text-muted-foreground"
                        >
                          No matching files found.
                        </td>
                      </tr>
                    ) : (
                      visibleFiles.map((doc) => (
                        <tr
                          key={doc._id}
                          className="transition-colors hover:bg-muted/30"
                        >
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => {
                                setViewDoc(doc);
                                setEditing(null);
                              }}
                              className="flex items-center gap-3 text-left cursor-pointer group"
                            >
                              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-muted/60 text-foreground/75">
                                <FileText size={15} />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate font-medium text-foreground group-hover:text-primary transition-colors">
                                  {doc.title || doc.name}
                                </p>
                                <p className="text-[11px] text-muted-foreground">
                                  {doc.category || 'General'} · {formatFileSize(doc.size)}
                                </p>
                              </div>
                            </button>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-xs text-foreground/85 tabular-nums">
                            {format(new Date(doc.createdAt), 'dd.MM.yyyy')}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3">
                            <div className="flex items-center gap-2">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-semibold text-primary">
                                {uploaderInitial}
                              </span>
                              <span className="text-xs font-medium text-foreground">
                                {uploaderName}
                              </span>
                            </div>
                          </td>
                          <td className="relative px-4 py-3 text-right">
                            <button
                              type="button"
                              aria-label={`Actions for ${doc.title || doc.name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuId((prev) => (prev === doc._id ? null : doc._id));
                              }}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
                            >
                              <MoreVertical size={15} />
                            </button>

                            {openMenuId === doc._id && (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="absolute right-4 top-11 z-30 w-40 rounded-xl border border-border bg-card p-1 text-left shadow-lg"
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setViewDoc(doc);
                                    setEditing(null);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground hover:bg-muted cursor-pointer"
                                >
                                  <Eye size={13} /> Preview
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    setViewDoc(doc);
                                    setEditing({
                                      id: doc._id,
                                      title: doc.title || doc.name,
                                      category: doc.category || 'General',
                                    });
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground hover:bg-muted cursor-pointer"
                                >
                                  <Pencil size={13} /> Edit details
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    void download(doc);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-foreground hover:bg-muted cursor-pointer"
                                >
                                  <Download size={13} /> Download
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    void remove(doc);
                                  }}
                                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-destructive hover:bg-destructive/10 cursor-pointer"
                                >
                                  <Trash2 size={13} /> Delete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </>
      )}

      {typeof document !== 'undefined' && uploadModal ? createPortal(uploadModal, document.body) : uploadModal}
      {typeof document !== 'undefined' && previewModal ? createPortal(previewModal, document.body) : previewModal}
    </section>
  );
}
