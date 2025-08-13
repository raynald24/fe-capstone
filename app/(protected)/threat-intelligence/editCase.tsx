"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Plus, Save, Trash2, X } from "lucide-react";

interface IOC {
  id: string;
  value: string;
}

interface MITRETechnique {
  id: string;
  name: string;
  description: string;
}

interface EditCaseProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: any) => void;
  initialData: any;
  scannedIOCs: IOC[];
}

export function EditCase({ isOpen, onClose, onSave, initialData, scannedIOCs }: EditCaseProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    date: initialData?.date || "",
    description: initialData?.description || "",
    impactedOS: initialData?.impactedOS || "",
    impactedServices: initialData?.impactedServices || "",
    mitreTechniques: initialData?.mitreTechniques || [{ id: "", name: "", description: "" }],
    iocs: initialData?.iocs || [""],
    mitigation: initialData?.mitigation || "",
    reference: initialData?.reference || "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleMITREChange = (index: number, field: string, value: string) => {
    const newTechniques = [...formData.mitreTechniques];
    newTechniques[index] = { ...newTechniques[index], [field]: value };
    setFormData({ ...formData, mitreTechniques: newTechniques });
  };

  const addMITRETechnique = () => {
    setFormData({
      ...formData,
      mitreTechniques: [...formData.mitreTechniques, { id: "", name: "", description: "" }],
    });
  };

  const removeMITRETechnique = (index: number) => {
    if (formData.mitreTechniques.length > 1) {
      const newTechniques = formData.mitreTechniques.filter((_: MITRETechnique, i: number) => i !== index);
      setFormData({ ...formData, mitreTechniques: newTechniques });
    }
  };

  const handleIOCChange = (index: number, value: string) => {
    const newIOCs = [...formData.iocs];
    newIOCs[index] = value;
    setFormData({ ...formData, iocs: newIOCs });
  };

  const addIOC = () => {
    setFormData({ ...formData, iocs: [...formData.iocs, ""] });
  };

  const removeIOC = (index: number) => {
    if (formData.iocs.length > 1) {
      const newIOCs = formData.iocs.filter((_: string, i: number) => i !== index);
      setFormData({ ...formData, iocs: newIOCs });
    }
  };

  const handleSave = () => {
    onSave(formData);
    onClose();
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {step === 1 ? "Edit Threat Case" : step === 2 ? "MITRE Techniques" : "IOCs, Mitigation & Reference"}
          </DialogTitle>
          <DialogDescription>
            {step === 1
              ? "Edit the basic details of the threat case."
              : step === 2
              ? "Edit MITRE ATT&CK techniques associated with this threat."
              : "Edit IOCs, mitigation steps, and references."}
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto space-y-4 py-4 pr-2">
          {step === 1 && (
            <>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="Name of threat"
                className="w-full"
              />
              <Input
                name="date"
                type="date"
                value={formData.date}
                onChange={handleInputChange}
                className="w-full"
              />
              <Textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Description"
                className="w-full"
              />
              <Input
                name="impactedOS"
                value={formData.impactedOS}
                onChange={handleInputChange}
                placeholder="Impacted OS"
                className="w-full"
              />
              <Input
                name="impactedServices"
                value={formData.impactedServices}
                onChange={handleInputChange}
                placeholder="Impacted Services"
                className="w-full"
              />
            </>
          )}
          {step === 2 && (
            <>
              {formData.mitreTechniques.map((technique: MITRETechnique, index: number) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={technique.id || ""}
                      onChange={(e) => handleMITREChange(index, "id", e.target.value)}
                      placeholder="MITRE ID"
                      className="w-full"
                    />
                    {formData.mitreTechniques.length > 1 && (
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => removeMITRETechnique(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                  <Input
                    value={technique.name || ""}
                    onChange={(e) => handleMITREChange(index, "name", e.target.value)}
                    placeholder="MITRE Name"
                    className="w-full"
                  />
                  <Textarea
                    value={technique.description || ""}
                    onChange={(e) => handleMITREChange(index, "description", e.target.value)}
                    placeholder="MITRE Description"
                    className="w-full"
                  />
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addMITRETechnique}>
                <Plus className="h-4 w-4 mr-2" /> Add MITRE Technique
              </Button>
            </>
          )}
          {step === 3 && (
            <>
              {formData.iocs.map((ioc: string, index: number) => (
                <div key={index} className="flex items-center gap-2">
                  <Input
                    value={ioc || ""}
                    onChange={(e) => handleIOCChange(index, e.target.value)}
                    placeholder={`IOC ${index + 1}`}
                    className="w-full"
                  />
                  {formData.iocs.length > 1 && (
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={() => removeIOC(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addIOC}>
                <Plus className="h-4 w-4 mr-2" /> Add IOC
              </Button>
              <Textarea
                name="mitigation"
                value={formData.mitigation}
                onChange={handleInputChange}
                placeholder="Mitigation"
                className="w-full"
              />
              <Input
                name="reference"
                value={formData.reference}
                onChange={handleInputChange}
                placeholder="Reference (URL)"
                className="w-full"
              />
            </>
          )}
        </div>
        <DialogFooter className="pt-2">
          <Button variant="outline" onClick={onClose}>
            <X className="h-4 w-4 mr-2" /> Cancel
          </Button>
          {step > 1 && <Button variant="outline" onClick={prevStep}>Back</Button>}
          {step < 3 ? (
            <Button onClick={nextStep}>Next</Button>
          ) : (
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" /> Save
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}