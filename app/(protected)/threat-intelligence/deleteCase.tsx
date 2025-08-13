"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Trash2 } from "lucide-react";

interface DeleteCaseProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  caseName: string;
}

export function DeleteCase({ isOpen, onClose, onConfirm, caseName }: DeleteCaseProps) {
  const handleDelete = () => {
    onConfirm();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Threat Case</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p>Are you sure you want to delete the case "{caseName}"? This action cannot be undone.</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            <Trash2 className="h-4 w-4 mr-2" /> Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}