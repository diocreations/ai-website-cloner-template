"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { getProjects, createProject, deleteProject, type Project } from "@/lib/api";

export default function DashboardPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  const fetchProjects = useCallback(async () => {
    try {
      const data = await getProjects();
      setProjects(data);
    } catch {
      /* API may not be running yet */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  async function handleCreate() {
    if (!newName.trim()) return;
    setCreating(true);
    try {
      await createProject({ name: newName.trim() });
      setNewName("");
      setShowNew(false);
      await fetchProjects();
    } catch {
      /* noop */
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } catch {
      /* noop */
    }
  }

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "32px",
        }}
      >
        <div>
          <h1 style={{ fontSize: "24px", fontWeight: 600, color: "#171717", margin: 0 }}>
            Projects
          </h1>
          <p style={{ fontSize: "14px", color: "#6b7280", margin: "4px 0 0" }}>
            Manage your websites and AI-generated projects
          </p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "linear-gradient(135deg, #4d96ff, #3080ff)",
            color: "white",
            border: "none",
            borderRadius: "10px",
            padding: "10px 20px",
            fontSize: "14px",
            fontWeight: 500,
            cursor: "pointer",
            transition: "opacity 0.2s",
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Create New Site
        </button>
      </div>

      {/* New project dialog */}
      {showNew && (
        <div
          style={{
            background: "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
            boxShadow: "rgba(234,238,248,0.35) 0px 4px 4px 1px",
            borderRadius: "13px",
            padding: "24px",
            marginBottom: "24px",
            display: "flex",
            gap: "12px",
            alignItems: "flex-end",
          }}
        >
          <div style={{ flex: 1 }}>
            <label
              htmlFor="project-name"
              style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "#171717", marginBottom: "6px" }}
            >
              Project name
            </label>
            <input
              id="project-name"
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="My awesome website"
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              style={{
                width: "100%",
                height: "40px",
                borderRadius: "10px",
                border: "1px solid rgba(0,0,0,0.1)",
                padding: "0 14px",
                fontSize: "14px",
                outline: "none",
                background: "white",
              }}
            />
          </div>
          <button
            onClick={handleCreate}
            disabled={creating}
            style={{
              background: "linear-gradient(135deg, #4d96ff, #3080ff)",
              color: "white",
              border: "none",
              borderRadius: "10px",
              padding: "10px 20px",
              fontSize: "14px",
              fontWeight: 500,
              cursor: creating ? "not-allowed" : "pointer",
              opacity: creating ? 0.7 : 1,
              whiteSpace: "nowrap",
            }}
          >
            {creating ? "Creating..." : "Create"}
          </button>
          <button
            onClick={() => {
              setShowNew(false);
              setNewName("");
            }}
            style={{
              background: "transparent",
              border: "1px solid rgba(0,0,0,0.1)",
              borderRadius: "10px",
              padding: "10px 16px",
              fontSize: "14px",
              cursor: "pointer",
              color: "#555",
            }}
          >
            Cancel
          </button>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div style={{ textAlign: "center", padding: "64px 0", color: "#6b7280" }}>
          Loading projects...
        </div>
      )}

      {/* Empty state */}
      {!loading && projects.length === 0 && (
        <div
          style={{
            textAlign: "center",
            padding: "64px 24px",
            background: "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
            boxShadow: "rgba(234,238,248,0.35) 0px 4px 4px 1px",
            borderRadius: "13px",
          }}
        >
          <svg
            width="48"
            height="48"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#ccc"
            strokeWidth="1.5"
            style={{ margin: "0 auto 16px" }}
          >
            <path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z" />
            <polyline points="13 2 13 9 20 9" />
          </svg>
          <h3 style={{ fontSize: "18px", fontWeight: 500, color: "#171717", margin: "0 0 8px" }}>
            No projects yet
          </h3>
          <p style={{ fontSize: "14px", color: "#6b7280", margin: 0 }}>
            Create your first AI-powered website to get started.
          </p>
        </div>
      )}

      {/* Projects grid */}
      {!loading && projects.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            gap: "20px",
          }}
        >
          {projects.map((project) => (
            <div
              key={project.id}
              style={{
                background: "linear-gradient(#f5f8ff -35%, #f9fbff 65%)",
                boxShadow: "rgba(234,238,248,0.35) 0px 4px 4px 1px",
                borderRadius: "13px",
                overflow: "hidden",
                transition: "transform 0.2s, box-shadow 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.boxShadow = "rgba(234,238,248,0.5) 0px 8px 16px 2px";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "rgba(234,238,248,0.35) 0px 4px 4px 1px";
              }}
            >
              {/* Thumbnail */}
              <div
                style={{
                  aspectRatio: "16/10",
                  background: "linear-gradient(135deg, #e8f0ff 0%, #f0f4ff 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {project.thumbnail ? (
                  <img
                    src={project.thumbnail}
                    alt={project.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#b0c4ff" strokeWidth="1.5">
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M3 9h18M9 21V9" />
                  </svg>
                )}
              </div>

              {/* Info */}
              <div style={{ padding: "16px" }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
                  <Link
                    href={`/dashboard/projects/${project.id}`}
                    style={{
                      fontSize: "15px",
                      fontWeight: 500,
                      color: "#171717",
                      textDecoration: "none",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {project.name}
                  </Link>
                  <button
                    onClick={() => handleDelete(project.id)}
                    title="Delete project"
                    style={{
                      background: "transparent",
                      border: "none",
                      cursor: "pointer",
                      padding: "4px",
                      color: "#aaa",
                      transition: "color 0.15s",
                      flexShrink: 0,
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = "#fb2c36")}
                    onMouseLeave={(e) => (e.currentTarget.style.color = "#aaa")}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
                    </svg>
                  </button>
                </div>
                {project.description && (
                  <p style={{ fontSize: "13px", color: "#6b7280", margin: 0 }}>
                    {project.description}
                  </p>
                )}
                {project.updatedAt && (
                  <p style={{ fontSize: "12px", color: "#aaa", margin: "8px 0 0" }}>
                    Updated {new Date(project.updatedAt).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
