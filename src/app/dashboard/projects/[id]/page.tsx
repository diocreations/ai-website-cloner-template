"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { getProject, updateProject, type Project } from "@/lib/api";

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getProject(id)
      .then((p) => {
        setProject(p);
        setEditName(p.name);
      })
      .catch(() => {
        /* project not found */
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSave() {
    if (!editName.trim() || !project) return;
    setSaving(true);
    try {
      const updated = await updateProject(project.id, { name: editName.trim() });
      setProject(updated);
      setEditing(false);
    } catch {
      /* noop */
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: "center", padding: "64px 0", color: "#6b7280" }}>
        Loading project...
      </div>
    );
  }

  if (!project) {
    return (
      <div style={{ textAlign: "center", padding: "64px 0" }}>
        <h2 style={{ fontSize: "20px", fontWeight: 500, color: "#171717", margin: "0 0 8px" }}>
          Project not found
        </h2>
        <Link
          href="/dashboard"
          style={{ color: "#3080ff", fontSize: "14px", textDecoration: "none" }}
        >
          Back to projects
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "24px" }}>
        <Link
          href="/dashboard"
          style={{ fontSize: "14px", color: "#6b7280", textDecoration: "none" }}
        >
          Projects
        </Link>
        <span style={{ color: "#ccc", fontSize: "12px" }}>/</span>
        <span style={{ fontSize: "14px", color: "#171717", fontWeight: 500 }}>
          {project.name}
        </span>
      </div>

      {/* Project header */}
      <div
        style={{
          background: "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
          boxShadow: "rgba(234,238,248,0.35) 0px 4px 4px 1px",
          borderRadius: "13px",
          padding: "24px",
          marginBottom: "24px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          {editing ? (
            <div style={{ display: "flex", gap: "10px", alignItems: "center", flex: 1 }}>
              <input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                style={{
                  flex: 1,
                  height: "38px",
                  borderRadius: "8px",
                  border: "1px solid rgba(0,0,0,0.1)",
                  padding: "0 12px",
                  fontSize: "14px",
                  outline: "none",
                  background: "white",
                }}
              />
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  background: "linear-gradient(135deg, #4d96ff, #3080ff)",
                  color: "white",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 16px",
                  fontSize: "13px",
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                {saving ? "Saving..." : "Save"}
              </button>
              <button
                onClick={() => {
                  setEditing(false);
                  setEditName(project.name);
                }}
                style={{
                  background: "transparent",
                  border: "1px solid rgba(0,0,0,0.1)",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontSize: "13px",
                  cursor: "pointer",
                  color: "#555",
                }}
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              <div>
                <h1 style={{ fontSize: "22px", fontWeight: 600, color: "#171717", margin: 0 }}>
                  {project.name}
                </h1>
                {project.description && (
                  <p style={{ fontSize: "14px", color: "#6b7280", margin: "4px 0 0" }}>
                    {project.description}
                  </p>
                )}
              </div>
              <button
                onClick={() => setEditing(true)}
                style={{
                  background: "transparent",
                  border: "1px solid rgba(0,0,0,0.1)",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontSize: "13px",
                  cursor: "pointer",
                  color: "#555",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 20h9M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                Edit
              </button>
            </>
          )}
        </div>

        {/* Meta info */}
        <div style={{ display: "flex", gap: "24px", marginTop: "16px" }}>
          {project.status && (
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <span
                style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  background: project.status === "published" ? "#22c55e" : "#eab308",
                }}
              />
              <span style={{ fontSize: "13px", color: "#6b7280", textTransform: "capitalize" }}>
                {project.status}
              </span>
            </div>
          )}
          {project.createdAt && (
            <span style={{ fontSize: "13px", color: "#aaa" }}>
              Created {new Date(project.createdAt).toLocaleDateString()}
            </span>
          )}
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontSize: "13px", color: "#3080ff", textDecoration: "none" }}
            >
              {project.url}
            </a>
          )}
        </div>
      </div>

      {/* Preview iframe */}
      <div
        style={{
          background: "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
          boxShadow: "rgba(234,238,248,0.35) 0px 4px 4px 1px",
          borderRadius: "13px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "12px 20px",
            borderBottom: "1px solid rgba(0,0,0,0.06)",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          {/* Browser dots */}
          <div style={{ display: "flex", gap: "6px" }}>
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#ff5f57" }} />
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#febc2e" }} />
            <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#28c840" }} />
          </div>
          <div
            style={{
              flex: 1,
              height: "28px",
              borderRadius: "6px",
              background: "rgba(0,0,0,0.04)",
              display: "flex",
              alignItems: "center",
              padding: "0 12px",
              fontSize: "12px",
              color: "#aaa",
            }}
          >
            {project.url ?? `webild.io/preview/${project.id}`}
          </div>
        </div>
        <div
          style={{
            aspectRatio: "16/9",
            background: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {project.url ? (
            <iframe
              src={project.url}
              title={project.name}
              style={{ width: "100%", height: "100%", border: "none" }}
              sandbox="allow-scripts allow-same-origin"
            />
          ) : (
            <div style={{ textAlign: "center", color: "#ccc" }}>
              <svg
                width="48"
                height="48"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                style={{ margin: "0 auto 12px" }}
              >
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <path d="M8 21h8M12 17v4" />
              </svg>
              <p style={{ fontSize: "14px", margin: 0 }}>Preview will appear here once the site is generated</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
