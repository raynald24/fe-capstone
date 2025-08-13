"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Plus, Save, Trash2 } from "lucide-react";

// --- Interfaces ---
interface MITRETechnique {
  name: string;
  description: string;
}

interface CaseData {
  id?: number;
  title: string;
  malware: string;
  date: string;
  description: string;
  impacted_os: string;
  impacted_services: string;
  mitre_techniques: MITRETechnique[];
  ioc_indicators: string[];
  mitigation: string;
  reference_url: string;
  iocs?: { indicator: string }[]; // Optional, coming from existing case data
}

interface AddCaseProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: Omit<CaseData, 'id' | 'iocs'>) => void;
  initialData?: Partial<CaseData> | null;
}

const getInitialFormData = (initialData?: Partial<CaseData> | null): CaseData => ({
    title: initialData?.title || "",
    malware: initialData?.malware || "",
    date: initialData?.date ? new Date(initialData.date).toISOString().split('T')[0] : "",
    description: initialData?.description || "",
    impacted_os: initialData?.impacted_os || "",
    impacted_services: initialData?.impacted_services || "",
    mitre_techniques: initialData?.mitre_techniques?.length ? initialData.mitre_techniques : [{ name: "", description: "" }],
    // If initialData has iocs (from GET), map them. Otherwise, use ioc_indicators (from create).
    ioc_indicators: initialData?.iocs?.map(ioc => ioc.indicator) || initialData?.ioc_indicators || [""],
    mitigation: initialData?.mitigation || "",
    reference_url: initialData?.reference_url || "",
});


export function AddCase({ isOpen, onClose, onSave, initialData }: AddCaseProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<CaseData>(getInitialFormData(initialData));

  useEffect(() => {
    // When the dialog opens or initialData changes, reset the form
    setFormData(getInitialFormData(initialData));
    setStep(1); // Reset to the first step
  }, [initialData, isOpen]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleMITREChange = (index: number, field: keyof MITRETechnique, value: string) => {
    const newTechniques = [...formData.mitre_techniques];
    newTechniques[index] = { ...newTechniques[index], [field]: value };
    setFormData({ ...formData, mitre_techniques: newTechniques });
  };

  const addMITRETechnique = () => {
    setFormData({
      ...formData,
      mitre_techniques: [...formData.mitre_techniques, { name: "", description: "" }],
    });
  };

  const removeMITRETechnique = (index: number) => {
    if (formData.mitre_techniques.length > 1) {
      const newTechniques = formData.mitre_techniques.filter((_, i) => i !== index);
      setFormData({ ...formData, mitre_techniques: newTechniques });
    }
  };

  const handleIOCChange = (index: number, value: string) => {
    const newIOCs = [...formData.ioc_indicators];
    newIOCs[index] = value;
    setFormData({ ...formData, ioc_indicators: newIOCs });
  };

  const addIOC = () => {
    setFormData({ ...formData, ioc_indicators: [...formData.ioc_indicators, ""] });
  };

  const removeIOC = (index: number) => {
    if (formData.ioc_indicators.length > 1) {
      const newIOCs = formData.ioc_indicators.filter((_, i) => i !== index);
      setFormData({ ...formData, ioc_indicators: newIOCs });
    }
  };

  const handleSave = () => {
    // Filter out empty IOCs before saving
    const finalData = {
        ...formData,
        ioc_indicators: formData.ioc_indicators.filter(ioc => ioc.trim() !== "")
    };
    onSave(finalData);
    onClose();
  };

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>
            {initialData?.id ? 'Edit Threat Case' : 'Add New Threat Case'} - Step {step}
          </DialogTitle>
          <DialogDescription>
            {step === 1
              ? "Enter the basic details of the threat case."
              : step === 2
              ? "Add MITRE ATT&CK techniques associated with this threat."
              : "Specify IOCs, mitigation steps, and references."}
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto space-y-4 py-4 pr-2">
          {step === 1 && (
            <>
              <Input name="title" value={formData.title} onChange={handleInputChange} placeholder="Title" />
              <Input name="malware" value={formData.malware} onChange={handleInputChange} placeholder="Malware Family" />
              <Input name="date" type="date" value={formData.date} onChange={handleInputChange} />
              <Textarea name="description" value={formData.description} onChange={handleInputChange} placeholder="Description" />
              <Input name="impacted_os" value={formData.impacted_os} onChange={handleInputChange} placeholder="Impacted OS" />
              <Input name="impacted_services" value={formData.impacted_services} onChange={handleInputChange} placeholder="Impacted Services" />
            </>
          )}
          {step === 2 && (
            <>
              {formData.mitre_techniques.map((technique, index) => (
                <div key={index} className="space-y-2 p-2 border rounded-md">
                  <div className="flex items-center justify-between">
                     <p className="text-sm font-medium">Technique {index + 1}</p>
                     {formData.mitre_techniques.length > 1 && (
                        <Button variant="destructive" size="icon" onClick={() => removeMITRETechnique(index)}>
                           <Trash2 className="h-4 w-4" />
                        </Button>
                     )} 
                  </div>
                  <Input value={technique.name} onChange={(e) => handleMITREChange(index, "name", e.target.value)} placeholder="MITRE Name (e.g., T1548)" />
                  <Textarea value={technique.description} onChange={(e) => handleMITREChange(index, "description", e.target.value)} placeholder="MITRE Description" />
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addMITRETechnique}>
                <Plus className="h-4 w-4 mr-2" /> Add MITRE Technique
              </Button>
            </>
          )}
          {step === 3 && (
            <>
              {formData.ioc_indicators.map((ioc, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Input value={ioc} onChange={(e) => handleIOCChange(index, e.target.value)} placeholder={`IOC ${index + 1} (e.g., 1.1.1.1 or example.com)`}/>
                  {formData.ioc_indicators.length > 1 && (
                    <Button variant="destructive" size="icon" onClick={() => removeIOC(index)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addIOC}>
                <Plus className="h-4 w-4 mr-2" /> Add IOC
              </Button>
              <Textarea name="mitigation" value={formData.mitigation} onChange={handleInputChange} placeholder="Mitigation" />
              <Input name="reference_url" value={formData.reference_url} onChange={handleInputChange} placeholder="Reference (URL)" />
            </>
          )}
        </div>
        <DialogFooter className="pt-2">
          {step > 1 && <Button variant="outline" onClick={prevStep}>Back</Button>}
          {step < 3 ? (
            <Button onClick={nextStep}>Next</Button>
          ) : ( //call the handlesave
            <Button onClick={handleSave}> 
              <Save className="h-4 w-4 mr-2" /> Save Case 
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
