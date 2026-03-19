"use client";

import { useState, useEffect } from "react";
import { MenuItem } from "@/types/menu";
import { fetchMenuItems, pushSuggestion } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { Loader2, Check, Send, X } from "lucide-react";
import Image from "next/image";

interface WaiterSuggestionBuilderProps {
  tableId: number;
  tableNumber: number;
  isOpen: boolean;
  onClose: () => void;
}

export function WaiterSuggestionBuilder({ tableId, tableNumber, isOpen, onClose }: WaiterSuggestionBuilderProps) {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [isPushing, setIsPushing] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setSelectedIds([]);
    setIsLoading(true);
    fetchMenuItems()
      .then(setItems)
      .catch(() => toast.error("Failed to load menu items"))
      .finally(() => setIsLoading(false));
  }, [isOpen]);

  const toggleItem = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const handlePush = async () => {
    if (selectedIds.length === 0) {
      toast.error("Select at least one item to suggest");
      return;
    }
    setIsPushing(true);
    try {
      await pushSuggestion(tableId, selectedIds.join(","));
      toast.success(`Suggestions sent to Table ${tableNumber}`);
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send suggestions");
    } finally {
      setIsPushing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-background w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h2 className="text-lg font-bold">Suggest Items for Table {tableNumber}</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Select items to recommend. They will be added directly to the active order if accepted.
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-muted transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {isLoading ? (
            <div className="flex justify-center items-center h-40">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {items.map(item => {
                const isSelected = selectedIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleItem(item.id)}
                    className={`relative p-3 rounded-xl border-2 cursor-pointer transition-all flex flex-col items-center text-center ${
                      isSelected ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"
                    }`}
                  >
                    <div className="relative w-20 h-20 mb-2 rounded-full overflow-hidden bg-muted flex-shrink-0">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full bg-secondary" />
                      )}
                      {isSelected && (
                        <div className="absolute inset-0 bg-primary/40 flex items-center justify-center">
                          <Check className="text-white w-7 h-7" />
                        </div>
                      )}
                    </div>
                    <span className="text-sm font-medium line-clamp-2 mb-1">{item.name}</span>
                    <span className="text-xs font-semibold text-primary mt-auto">£{item.price}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex gap-3 p-5 border-t">
          <Button variant="outline" onClick={onClose} disabled={isPushing} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handlePush} disabled={isPushing || selectedIds.length === 0} className="flex-[2] text-white font-semibold">
            {isPushing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
            Send {selectedIds.length > 0 ? `(${selectedIds.length})` : ""} to Table
          </Button>
        </div>
      </div>
    </div>
  );
}
