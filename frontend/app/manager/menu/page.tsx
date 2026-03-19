"use client";

import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Header } from "@/components/header";
import { Footer } from "@/components/landing/footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import {
  fetchMenuItemsAuth,
  fetchCategories,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  updateStockPrice,
  updateProfitMargin,
  incrementStock,
} from "@/lib/api";
import { MenuItem, Category } from "@/types/menu";
import {
  Loader2,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Package,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";

interface MenuItemFormData {
  name: string;
  description: string;
  stock_price: string;
  profit_margin: string;
  category: string;
  calories: string;
  is_vegetarian: boolean;
  is_vegan: boolean;
  is_gluten_free: boolean;
  stock_quantity: string;
  low_stock_threshold: string;
}

const emptyForm: MenuItemFormData = {
  name: "",
  description: "",
  stock_price: "",
  profit_margin: "60",
  category: "",
  calories: "",
  is_vegetarian: false,
  is_vegan: false,
  is_gluten_free: false,
  stock_quantity: "10",
  low_stock_threshold: "5",
};

function computeRetailPrice(stockPrice: string, profitMargin: string): string {
  const sp = parseFloat(stockPrice);
  const pm = parseFloat(profitMargin);
  if (isNaN(sp) || isNaN(pm) || sp <= 0) return "—";
  const effectiveMargin = pm > 60 ? pm : 60;
  return ((effectiveMargin + 100) / 100 * sp).toFixed(2);
}

export default function ManagerMenuPage() {
  const { isManager, isAdmin } = useAuth();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<MenuItemFormData>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [sortField, setSortField] = useState<string>("name");
  const [sortAsc, setSortAsc] = useState(true);

  const canView = isManager || isAdmin;

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [menuItems, cats] = await Promise.all([
        fetchMenuItemsAuth(),
        fetchCategories(),
      ]);
      setItems(menuItems);
      setCategories(cats);
    } catch (err: any) {
      toast.error(err.message || "Failed to load menu data");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (canView) loadData();
  }, [canView, loadData]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const sortedItems = [...items].sort((a, b) => {
    let aVal: any, bVal: any;
    switch (sortField) {
      case "name": aVal = a.name; bVal = b.name; break;
      case "category": aVal = a.category_details?.name || ""; bVal = b.category_details?.name || ""; break;
      case "stock_price": aVal = parseFloat(a.stock_price || "0"); bVal = parseFloat(b.stock_price || "0"); break;
      case "profit_margin": aVal = a.profit_margin || 0; bVal = b.profit_margin || 0; break;
      case "retail_price": aVal = parseFloat(a.price || "0"); bVal = parseFloat(b.price || "0"); break;
      case "stock": aVal = a.stock_quantity || 0; bVal = b.stock_quantity || 0; break;
      default: aVal = a.name; bVal = b.name;
    }
    if (aVal < bVal) return sortAsc ? -1 : 1;
    if (aVal > bVal) return sortAsc ? 1 : -1;
    return 0;
  });

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEditForm = (item: MenuItem) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      description: item.description,
      stock_price: item.stock_price || "",
      profit_margin: String(item.profit_margin || 60),
      category: String(item.category_details?.id || ""),
      calories: String(item.calories),
      is_vegetarian: item.is_vegetarian,
      is_vegan: item.is_vegan,
      is_gluten_free: item.is_gluten_free,
      stock_quantity: String(item.stock_quantity || 0),
      low_stock_threshold: String(item.low_stock_threshold || 5),
    });
    setShowForm(true);
  };

  const handleSave = async () => {
    const margin = parseFloat(form.profit_margin);
    if (margin < 60) {
      toast.error("Profit margin must be at least 60%");
      return;
    }
    if (!form.name || !form.description || !form.stock_price || !form.category || !form.calories) {
      toast.error("Please fill in all required fields");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        description: form.description,
        stock_price: parseFloat(form.stock_price),
        profit_margin: parseInt(form.profit_margin),
        category: parseInt(form.category),
        calories: parseInt(form.calories),
        is_vegetarian: form.is_vegetarian,
        is_vegan: form.is_vegan,
        is_gluten_free: form.is_gluten_free,
        stock_quantity: parseInt(form.stock_quantity),
        low_stock_threshold: parseInt(form.low_stock_threshold),
      };

      if (editingId) {
        await updateMenuItem(editingId, payload);
        toast.success("Menu item updated");
      } else {
        await createMenuItem(payload);
        toast.success("Menu item created");
      }
      setShowForm(false);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMenuItem(id);
      toast.success("Menu item deleted");
      setDeleteConfirm(null);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete");
    }
  };

  const handleQuickStock = async (id: number, increment: number) => {
    try {
      await incrementStock(id, increment);
      await loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to update stock");
    }
  };

  if (!canView) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-16">
          <div className="container mx-auto px-4 text-center">
            <AlertTriangle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
            <p className="text-muted-foreground">Only managers and admins can access menu management.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const SortIcon = ({ field }: { field: string }) => {
    if (sortField !== field) return null;
    return sortAsc ? <ChevronUp className="h-3 w-3 inline ml-1" /> : <ChevronDown className="h-3 w-3 inline ml-1" />;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold flex items-center gap-3">
                <Package className="h-8 w-8 text-primary" />
                Menu Management
              </h1>
              <p className="text-muted-foreground mt-1">Add, edit, and manage menu items and pricing</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={loadData} disabled={isLoading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              <Button onClick={openAddForm}>
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </div>
          </div>

          {/* Add/Edit Form */}
          {showForm && (
            <Card className="p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">
                  {editingId ? "Edit Menu Item" : "Add New Menu Item"}
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setShowForm(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Name */}
                <div>
                  <label className="block text-sm font-medium mb-1">Name *</label>
                  <input
                    className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium mb-1">Category *</label>
                  <select
                    className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                  >
                    <option value="">Select category</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                {/* Calories */}
                <div>
                  <label className="block text-sm font-medium mb-1">Calories (kCal) *</label>
                  <input
                    type="number"
                    className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                    value={form.calories}
                    onChange={e => setForm({ ...form, calories: e.target.value })}
                  />
                </div>

                {/* Stock Price */}
                <div>
                  <label className="block text-sm font-medium mb-1">Stock Price (£) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                    value={form.stock_price}
                    onChange={e => setForm({ ...form, stock_price: e.target.value })}
                  />
                </div>

                {/* Profit Margin */}
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Profit Margin (%) *
                    <span className="text-muted-foreground ml-1 font-normal">min 60%</span>
                  </label>
                  <input
                    type="number"
                    min="60"
                    className={`w-full border rounded-md px-3 py-2 text-sm bg-background ${
                      parseFloat(form.profit_margin) < 60 ? "border-red-500" : ""
                    }`}
                    value={form.profit_margin}
                    onChange={e => setForm({ ...form, profit_margin: e.target.value })}
                  />
                  {parseFloat(form.profit_margin) < 60 && (
                    <p className="text-red-500 text-xs mt-1">Margin cannot be below 60%</p>
                  )}
                </div>

                {/* Computed Retail Price Preview */}
                <div>
                  <label className="block text-sm font-medium mb-1">Retail Price (computed)</label>
                  <div className="w-full border rounded-md px-3 py-2 text-sm bg-muted text-foreground font-semibold">
                    £{computeRetailPrice(form.stock_price, form.profit_margin)}
                  </div>
                </div>

                {/* Stock Quantity */}
                <div>
                  <label className="block text-sm font-medium mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                    value={form.stock_quantity}
                    onChange={e => setForm({ ...form, stock_quantity: e.target.value })}
                  />
                </div>

                {/* Low Stock Threshold */}
                <div>
                  <label className="block text-sm font-medium mb-1">Low Stock Threshold</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                    value={form.low_stock_threshold}
                    onChange={e => setForm({ ...form, low_stock_threshold: e.target.value })}
                  />
                </div>

                {/* Dietary Flags */}
                <div className="flex items-end gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.is_vegetarian}
                      onChange={e => setForm({ ...form, is_vegetarian: e.target.checked })}
                    />
                    Vegetarian
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.is_vegan}
                      onChange={e => setForm({ ...form, is_vegan: e.target.checked })}
                    />
                    Vegan
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.is_gluten_free}
                      onChange={e => setForm({ ...form, is_gluten_free: e.target.checked })}
                    />
                    Gluten-Free
                  </label>
                </div>
              </div>

              {/* Description */}
              <div className="mt-4">
                <label className="block text-sm font-medium mb-1">Description *</label>
                <textarea
                  className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                  rows={3}
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                />
              </div>

              {/* Save/Cancel */}
              <div className="flex gap-3 mt-6">
                <Button onClick={handleSave} disabled={saving || parseFloat(form.profit_margin) < 60}>
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingId ? "Update Item" : "Create Item"}
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </Card>
          )}

          {/* Loading State */}
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            /* Menu Items Table */
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="text-left p-3 cursor-pointer hover:bg-muted" onClick={() => handleSort("name")}>
                        Name <SortIcon field="name" />
                      </th>
                      <th className="text-left p-3 cursor-pointer hover:bg-muted" onClick={() => handleSort("category")}>
                        Category <SortIcon field="category" />
                      </th>
                      <th className="text-right p-3 cursor-pointer hover:bg-muted" onClick={() => handleSort("stock_price")}>
                        Stock Price <SortIcon field="stock_price" />
                      </th>
                      <th className="text-right p-3 cursor-pointer hover:bg-muted" onClick={() => handleSort("profit_margin")}>
                        Margin <SortIcon field="profit_margin" />
                      </th>
                      <th className="text-right p-3 cursor-pointer hover:bg-muted" onClick={() => handleSort("retail_price")}>
                        Retail Price <SortIcon field="retail_price" />
                      </th>
                      <th className="text-center p-3 cursor-pointer hover:bg-muted" onClick={() => handleSort("stock")}>
                        Stock <SortIcon field="stock" />
                      </th>
                      <th className="text-center p-3">Status</th>
                      <th className="text-right p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sortedItems.map(item => (
                      <tr key={item.id} className="border-b hover:bg-muted/30 transition-colors">
                        <td className="p-3 font-medium">{item.name}</td>
                        <td className="p-3 text-muted-foreground">{item.category_details?.name || "—"}</td>
                        <td className="p-3 text-right">£{parseFloat(item.stock_price || "0").toFixed(2)}</td>
                        <td className="p-3 text-right">{item.profit_margin || 60}%</td>
                        <td className="p-3 text-right font-semibold">£{parseFloat(item.price).toFixed(2)}</td>
                        <td className="p-3">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleQuickStock(item.id, -1)}
                              className="w-6 h-6 rounded bg-muted hover:bg-red-100 flex items-center justify-center text-xs"
                              disabled={(item.stock_quantity || 0) <= 0}
                            >
                              -
                            </button>
                            <span className={`w-8 text-center font-medium ${
                              (item.stock_quantity || 0) === 0 ? "text-red-600" :
                              item.is_low_stock ? "text-yellow-600" : "text-green-600"
                            }`}>
                              {item.stock_quantity ?? 0}
                            </span>
                            <button
                              onClick={() => handleQuickStock(item.id, 1)}
                              className="w-6 h-6 rounded bg-muted hover:bg-green-100 flex items-center justify-center text-xs"
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td className="p-3 text-center">
                          {!item.available ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-red-100 text-red-700">
                              Out of Stock
                            </span>
                          ) : item.is_low_stock ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-700">
                              Low Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs bg-green-100 text-green-700">
                              Available
                            </span>
                          )}
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditForm(item)}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                            {deleteConfirm === item.id ? (
                              <div className="flex items-center gap-1">
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={() => handleDelete(item.id)}
                                >
                                  Confirm
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setDeleteConfirm(null)}
                                >
                                  <X className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setDeleteConfirm(item.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5 text-red-500" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {items.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  No menu items found. Click &quot;Add Item&quot; to create one.
                </div>
              )}
            </Card>
          )}

          {/* Summary */}
          {!isLoading && items.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <Card className="p-4 text-center">
                <p className="text-2xl font-bold">{items.length}</p>
                <p className="text-sm text-muted-foreground">Total Items</p>
              </Card>
              <Card className="p-4 text-center">
                <p className="text-2xl font-bold text-yellow-600">
                  {items.filter(i => i.is_low_stock).length}
                </p>
                <p className="text-sm text-muted-foreground">Low Stock</p>
              </Card>
              <Card className="p-4 text-center">
                <p className="text-2xl font-bold text-red-600">
                  {items.filter(i => !i.available).length}
                </p>
                <p className="text-sm text-muted-foreground">Out of Stock</p>
              </Card>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
