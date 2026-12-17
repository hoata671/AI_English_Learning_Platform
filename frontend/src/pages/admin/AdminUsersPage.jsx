import { useEffect, useState } from "react";

import { createUser, deleteUser, getUsers, updateUser } from "../../services/userService";

const emptyForm = { name: "", email: "", password: "", role: "user" };

function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingUserId, setEditingUserId] = useState(null);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState("loading");

  const loadUsers = () => {
    setStatus("loading");
    getUsers()
      .then((data) => {
        setUsers(data);
        setStatus("ready");
      })
      .catch(() => {
        setStatus("error");
        setMessage("Could not load users.");
      });
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingUserId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      const payload = { ...form };
      if (editingUserId && !payload.password) {
        delete payload.password;
      }

      if (editingUserId) {
        await updateUser(editingUserId, payload);
        setMessage("User updated.");
      } else {
        await createUser(payload);
        setMessage("User created.");
      }

      resetForm();
      loadUsers();
    } catch (error) {
      setMessage(error.response?.data?.detail || "Could not save user.");
    }
  };

  const startEdit = (user) => {
    setEditingUserId(user.id);
    setForm({ name: user.name, email: user.email, password: "", role: user.role });
  };

  const handleDelete = async (userId) => {
    await deleteUser(userId);
    loadUsers();
  };

  return (
    <section className="grid gap-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Admin</p>
        <h1 className="mt-2 text-3xl font-bold">User Management</h1>
      </div>

      <form className="grid gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm" onSubmit={handleSubmit}>
        <div className="grid gap-4 md:grid-cols-4">
          <input className="rounded-md border border-slate-300 px-3 py-2" name="name" onChange={updateField} placeholder="Name" required value={form.name} />
          <input className="rounded-md border border-slate-300 px-3 py-2" name="email" onChange={updateField} placeholder="Email" required type="email" value={form.email} />
          <input className="rounded-md border border-slate-300 px-3 py-2" minLength={6} name="password" onChange={updateField} placeholder={editingUserId ? "New password" : "Password"} required={!editingUserId} type="password" value={form.password} />
          <select className="rounded-md border border-slate-300 px-3 py-2" name="role" onChange={updateField} value={form.role}>
            <option value="user">User</option>
            <option value="instructor">Instructor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div className="flex gap-3">
          <button className="rounded-md bg-brand-700 px-4 py-2 font-semibold text-white" type="submit">
            {editingUserId ? "Update user" : "Add user"}
          </button>
          {editingUserId ? (
            <button className="rounded-md border border-slate-300 px-4 py-2 font-semibold" onClick={resetForm} type="button">
              Cancel
            </button>
          ) : null}
        </div>
        {message ? <p className="text-sm text-slate-600">{message}</p> : null}
      </form>

      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        {status === "loading" ? <p className="p-4 text-sm text-slate-600">Loading users...</p> : null}
        {status === "error" ? <p className="p-4 text-sm text-red-700">Admin permission is required.</p> : null}
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {status === "ready" && users.map((user) => (
              <tr className="border-t border-slate-200" key={user.id}>
                <td className="px-4 py-3 font-medium">{user.name}</td>
                <td className="px-4 py-3">{user.email}</td>
                <td className="px-4 py-3">{user.role}</td>
                <td className="flex gap-2 px-4 py-3">
                  <button className="rounded-md border border-slate-300 px-3 py-1 font-semibold" onClick={() => startEdit(user)} type="button">
                    Edit
                  </button>
                  <button className="rounded-md border border-red-200 px-3 py-1 font-semibold text-red-700" onClick={() => handleDelete(user.id)} type="button">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default AdminUsersPage;
