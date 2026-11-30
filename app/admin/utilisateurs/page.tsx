"use client";

import { useState, useEffect, useMemo } from "react";
import { Search, Eye, ShieldOff, ShieldCheck, Pencil, Trash2, KeyRound } from "@/lib/icons";
import ModerationTable from "@/components/admin/ModerationTable";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { useToastStore } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { adminApi } from "@/lib/api";

type AdminUserRole = "USER" | "VENDOR" | "ADMIN";
type AdminUserStatus = "ACTIVE" | "SUSPENDED";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: AdminUserRole;
  createdAt: string;
  ordersCount: number;
  status: AdminUserStatus;
  isActive?: boolean;
}

type RoleFilter = "ALL" | AdminUserRole;

const ROLE_BADGE: Record<AdminUserRole, { label: string; className: string }> = {
  USER: { label: "Client", className: "bg-blue-50 text-blue-700" },
  VENDOR: { label: "Vendeur", className: "bg-purple-50 text-purple-700" },
  ADMIN: { label: "Admin", className: "bg-red-50 text-red-700" },
};

const ROLE_FILTERS: { key: RoleFilter; label: string }[] = [
  { key: "ALL", label: "Tous" },
  { key: "USER", label: "Clients" },
  { key: "VENDOR", label: "Vendeurs" },
  { key: "ADMIN", label: "Admins" },
];

export default function AdminUtilisateursPage() {
  const token = useAuthStore((s) => s.token);
  const { show } = useToastStore();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [profileUser, setProfileUser] = useState<AdminUser | null>(null);
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", phone: "", role: "USER" as AdminUserRole });
  const [editLoading, setEditLoading] = useState(false);
  const [deleteUser, setDeleteUser] = useState<AdminUser | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [pwdUser, setPwdUser] = useState<AdminUser | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [pwdLoading, setPwdLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    adminApi
      .getUsers(token)
      .then((res) => setUsers((res as { data: AdminUser[] }).data ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchRole = roleFilter === "ALL" || u.role === roleFilter;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return matchRole && matchSearch;
    });
  }, [users, search, roleFilter]);

  const openEdit = (user: AdminUser) => {
    setEditUser(user);
    setEditForm({ name: user.name, email: user.email, phone: user.phone, role: user.role });
  };

  const handleEdit = async () => {
    if (!token || !editUser) return;
    setEditLoading(true);
    try {
      await adminApi.updateUser(token, editUser.id, editForm);
      setUsers((prev) => prev.map((u) => u.id === editUser.id ? { ...u, ...editForm } : u));
      show("Utilisateur mis à jour", "success");
      setEditUser(null);
    } catch {
      show("Erreur lors de la modification", "error");
    } finally {
      setEditLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !deleteUser) return;
    setDeleteLoading(true);
    try {
      await adminApi.deleteUser(token, deleteUser.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteUser.id));
      show(`${deleteUser.name} supprimé`, "success");
      setDeleteUser(null);
    } catch {
      show("Erreur lors de la suppression", "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!token || !pwdUser || newPassword.length < 6) return;
    setPwdLoading(true);
    try {
      await adminApi.resetUserPassword(token, pwdUser.id, newPassword);
      show("Mot de passe mis à jour", "success");
      setPwdUser(null);
      setNewPassword("");
    } catch {
      show("Erreur lors du changement de mot de passe", "error");
    } finally {
      setPwdLoading(false);
    }
  };

  const toggleStatus = async (user: AdminUser) => {
    if (!token) return;
    try {
      await adminApi.toggleUser(token, user.id);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id
            ? {
                ...u,
                status: u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE",
                isActive: !u.isActive,
              }
            : u
        )
      );
      const next = user.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE";
      show(
        next === "SUSPENDED"
          ? `${user.name} a ete suspendu`
          : `${user.name} a ete reactive`,
        next === "SUSPENDED" ? "error" : "success"
      );
    } catch {
      show("Erreur lors de la modification", "error");
    }
  };

  const columns = [
    {
      key: "name",
      label: "Nom",
      render: (_: unknown, row: AdminUser) => (
        <span className="font-semibold text-gray-900">{row.name}</span>
      ),
    },
    { key: "email", label: "Email" },
    { key: "phone", label: "Telephone" },
    {
      key: "role",
      label: "Role",
      render: (val: unknown) => {
        const r = ROLE_BADGE[val as AdminUserRole];
        return (
          <span className={cn("text-xs font-semibold px-2 py-1 rounded-full", r.className)}>
            {r.label}
          </span>
        );
      },
    },
    {
      key: "ordersCount",
      label: "Commandes",
      render: (val: unknown) => (
        <span className="text-sm font-sans text-gray-700">{String(val ?? 0)}</span>
      ),
    },
    {
      key: "status",
      label: "Statut",
      render: (val: unknown, row: AdminUser) => {
        const isActive =
          val === "ACTIVE" || row.isActive === true;
        return (
          <span
            className={cn(
              "text-xs font-semibold px-2 py-1 rounded-full",
              isActive ? "bg-green-50 text-green-700" : "bg-red-50 text-red-600"
            )}
          >
            {isActive ? "Actif" : "Suspendu"}
          </span>
        );
      },
    },
  ];

  const actions = (row: AdminUser) => {
    const isActive = row.status === "ACTIVE" || row.isActive === true;
    const isSelf = row.role === "ADMIN";
    return (
      <div className="flex flex-wrap gap-1">
        <Button size="sm" variant="ghost" className="bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200" onClick={() => setProfileUser(row)} aria-label={`Voir ${row.name}`}>
          <Eye size={14} /> Voir
        </Button>
        <Button size="sm" variant="ghost" className="bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200" onClick={() => openEdit(row)} aria-label={`Modifier ${row.name}`}>
          <Pencil size={14} /> Modifier
        </Button>
        <Button size="sm" variant="ghost" className="bg-yellow-50 text-yellow-700 hover:bg-yellow-100 border border-yellow-200" onClick={() => { setPwdUser(row); setNewPassword(""); }} aria-label={`Mot de passe ${row.name}`}>
          <KeyRound size={14} /> MDP
        </Button>
        <Button size="sm" variant="ghost" className={cn("border", isActive ? "bg-red-50 text-red-600 hover:bg-red-100 border-red-200" : "bg-green-50 text-green-700 hover:bg-green-100 border-green-200")} onClick={() => toggleStatus(row)} disabled={isSelf} aria-label={isActive ? `Suspendre ${row.name}` : `Reactiver ${row.name}`}>
          {isActive ? <ShieldOff size={14} /> : <ShieldCheck size={14} />}
          {isActive ? "Suspendre" : "Reactiver"}
        </Button>
        <Button size="sm" variant="ghost" className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200" onClick={() => setDeleteUser(row)} disabled={isSelf} aria-label={`Supprimer ${row.name}`}>
          <Trash2 size={14} /> Supprimer
        </Button>
      </div>
    );
  };

  if (loading)
    return (
      <div className="p-8 text-center text-gray-400">Chargement...</div>
    );

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-display font-extrabold text-gray-900">
          Gestion des utilisateurs
        </h1>
        <p className="text-sm text-gray-500 font-sans mt-1">
          {users.length} utilisateurs inscrits sur la plateforme.
        </p>
      </div>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Barre de recherche */}
        <div className="relative flex-1 sm:max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="search"
            placeholder="Rechercher par nom ou email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm font-sans border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange bg-white"
          />
        </div>

        {/* Filtre par role */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-x-auto">
          {ROLE_FILTERS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setRoleFilter(key)}
              className={cn(
                "px-3 py-2 rounded-lg text-xs font-semibold font-sans transition-colors whitespace-nowrap",
                roleFilter === key
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tableau */}
      <ModerationTable<AdminUser>
        items={filtered}
        columns={columns}
        actions={actions}
        emptyMessage="Aucun utilisateur trouve"
      />

      {/* Modal modifier utilisateur */}
      <Modal isOpen={!!editUser} onClose={() => setEditUser(null)} title="Modifier l'utilisateur" size="md">
        {editUser && (
          <div className="space-y-4">
            <div className="space-y-3">
              {(["name", "email", "phone"] as const).map((field) => (
                <div key={field}>
                  <label className="block text-xs font-semibold text-gray-600 mb-1 capitalize">{field === "name" ? "Nom" : field === "email" ? "Email" : "Téléphone"}</label>
                  <input
                    type={field === "email" ? "email" : "text"}
                    value={editForm[field]}
                    onChange={(e) => setEditForm((f) => ({ ...f, [field]: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
                  />
                </div>
              ))}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Rôle</label>
                <select value={editForm.role} onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value as AdminUserRole }))} className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange">
                  <option value="USER">Client</option>
                  <option value="VENDOR">Vendeur</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" size="md" onClick={() => setEditUser(null)}>Annuler</Button>
              <Button variant="primary" size="md" loading={editLoading} onClick={handleEdit}>Enregistrer</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal suppression */}
      <Modal isOpen={!!deleteUser} onClose={() => setDeleteUser(null)} title="Supprimer l'utilisateur" size="sm">
        {deleteUser && (
          <div className="space-y-4">
            <p className="text-sm font-sans text-gray-700">
              Supprimer définitivement <strong>{deleteUser.name}</strong> ({deleteUser.email}) ? Cette action est irréversible.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="md" onClick={() => setDeleteUser(null)}>Annuler</Button>
              <Button variant="primary" size="md" loading={deleteLoading} className="bg-red-600 hover:bg-red-700" onClick={handleDelete}>Supprimer</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal mot de passe */}
      <Modal isOpen={!!pwdUser} onClose={() => setPwdUser(null)} title="Changer le mot de passe" size="sm">
        {pwdUser && (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 font-sans">Nouveau mot de passe pour <strong>{pwdUser.name}</strong></p>
            <input
              type="password"
              placeholder="Minimum 6 caractères"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
            />
            <div className="flex justify-end gap-2">
              <Button variant="ghost" size="md" onClick={() => setPwdUser(null)}>Annuler</Button>
              <Button variant="primary" size="md" loading={pwdLoading} disabled={newPassword.length < 6} onClick={handleResetPassword}>Enregistrer</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal profil utilisateur */}
      <Modal
        isOpen={!!profileUser}
        onClose={() => setProfileUser(null)}
        title="Profil utilisateur"
        size="md"
      >
        {profileUser && (
          <div className="space-y-4">
            {/* Avatar */}
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                <span className="text-brand-orange font-display font-bold text-xl">
                  {profileUser.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <p className="font-display font-bold text-gray-900 text-lg">
                  {profileUser.name}
                </p>
                <span
                  className={cn(
                    "text-xs font-semibold px-2 py-0.5 rounded-full",
                    ROLE_BADGE[profileUser.role].className
                  )}
                >
                  {ROLE_BADGE[profileUser.role].label}
                </span>
              </div>
            </div>

            {/* Infos */}
            <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm font-sans">
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Email</span>
                <span className="font-medium text-gray-800">{profileUser.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Telephone</span>
                <span className="font-medium text-gray-800">{profileUser.phone}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Inscription</span>
                <span className="font-medium text-gray-800">
                  {new Date(profileUser.createdAt).toLocaleDateString("fr-CI", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Commandes</span>
                <span className="font-bold text-brand-orange">{profileUser.ordersCount ?? 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-500">Statut</span>
                <span
                  className={cn(
                    "text-xs font-semibold px-2 py-1 rounded-full",
                    profileUser.status === "ACTIVE" || profileUser.isActive
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-600"
                  )}
                >
                  {profileUser.status === "ACTIVE" || profileUser.isActive
                    ? "Actif"
                    : "Suspendu"}
                </span>
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <Button
                variant="ghost"
                size="md"
                onClick={() => setProfileUser(null)}
              >
                Fermer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

type Column<T> = import("@/components/admin/ModerationTable").Column<T>;
