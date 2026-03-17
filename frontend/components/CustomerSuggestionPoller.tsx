"use client";

import { useEffect, useState, useRef } from "react";
import { MenuItem } from "@/types/menu";
import { fetchPublicSuggestions, fetchMenuItems, getPublicTableId, acceptPublicSuggestions } from "@/lib/api";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { X, Sparkles, Loader2 } from "lucide-react";
import Image from "next/image";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";

export function CustomerSuggestionPoller() {
  const [tableId, setTableId] = useState<number | null>(null);
  const [suggestedItems, setSuggestedItems] = useState<MenuItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isAccepting, setIsAccepting] = useState(false);
  const lastSeen = useRef<string>("");
  const searchParams = useSearchParams();

  useEffect(() => {
    const resolve = async (tableNum: number) => {
      const id = await getPublicTableId(tableNum);
      if (id) setTableId(id);
    };

    const urlTable = searchParams.get("table");
    if (urlTable) {
      const n = parseInt(urlTable, 10);
      if (!isNaN(n)) {
        localStorage.setItem("grupo34_table_number", n.toString());
        resolve(n);
      }
    } else {
      const saved = localStorage.getItem("grupo34_table_number");
      if (saved) resolve(parseInt(saved, 10));
    }
  }, [searchParams]);

  useEffect(() => {
    if (!tableId) return;
    let active = true;

    const check = async () => {
      try {
        const data = await fetchPublicSuggestions(tableId);
        if (!active || !data?.current_suggestions) return;
        if (data.current_suggestions === lastSeen.current) return;

        const ids = data.current_suggestions
          .split(",")
          .map((s: string) => parseInt(s.trim(), 10))
          .filter((n: number) => !isNaN(n));

        if (ids.length === 0) return;

        const allItems = await fetchMenuItems();
        const matched = allItems.filter(item => ids.includes(item.id));
        if (matched.length === 0) return;

        lastSeen.current = data.current_suggestions;
        setSuggestedItems(matched);
        setShowModal(true);
      } catch {
        // silently ignore polling errors
      }
    };

    check();
    const interval = setInterval(check, 10000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [tableId]);

  const handleAccept = async () => {
    if (!tableId) return;
    setIsAccepting(true);
    try {
      await acceptPublicSuggestions(tableId, suggestedItems.map(i => i.id));
      toast.success("Items added to your order!");
      setShowModal(false);
      setSuggestedItems([]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "No active order found for this table");
    } finally {
      setIsAccepting(false);
    }
  };

  const handleDecline = () => {
    if (tableId) {
      fetch(`${API_BASE}/tables/${tableId}/public-clear-suggestion/`, { cache: "no-store" }).catch(() => {});
    }
    setShowModal(false);
    setSuggestedItems([]);
  };

  if (!showModal || suggestedItems.length === 0) return null;

  const extra = suggestedItems.reduce((sum, item) => sum + parseFloat(item.price), 0);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-background w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        <div className="bg-primary/10 p-6 border-b border-primary/20 text-center relative">
          <button onClick={handleDecline} className="absolute top-4 right-4 p-2 rounded-full hover:bg-black/10">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
          <div className="mx-auto w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center mb-3 text-primary">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-serif font-bold">Your Waiter Recommends...</h2>
          <p className="text-sm text-primary font-medium mt-1">These pair perfectly with your meal!</p>
        </div>

        <div className="p-6 overflow-y-auto max-h-[40vh] space-y-3">
          {suggestedItems.map(item => (
            <div key={item.id} className="flex items-center gap-4 bg-secondary/30 p-3 rounded-xl border border-border">
              <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                {item.image ? (
                  <Image src={item.image} alt={item.name} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-secondary" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm">{item.name}</p>
                <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">{item.description}</p>
              </div>
              <span className="font-bold text-primary text-sm flex-shrink-0">£{item.price}</span>
            </div>
          ))}
        </div>

        <div className="p-6 border-t">
          <div className="flex justify-between items-center mb-4 text-sm">
            <span className="text-muted-foreground">Additional cost:</span>
            <span className="font-bold text-lg">£{extra.toFixed(2)}</span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleDecline}
              disabled={isAccepting}
              className="flex-1 py-3 rounded-xl font-semibold text-muted-foreground bg-secondary hover:bg-secondary/80 transition-colors"
            >
              No Thanks
            </button>
            <button
              onClick={handleAccept}
              disabled={isAccepting}
              className="flex-[2] py-3 rounded-xl font-semibold text-white bg-primary hover:bg-primary/90 transition-colors flex items-center justify-center shadow-md shadow-primary/20"
            >
              {isAccepting ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Adding...</>
              ) : (
                "Add to Current Order"
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
