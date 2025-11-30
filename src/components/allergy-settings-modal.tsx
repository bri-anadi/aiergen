"use client"

import { useState, useEffect } from "react"
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalBody,
  ModalFooter,
} from "@/components/ui/modal"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { IconCircleX } from "@intentui/icons"

// Daftar alergi umum
const COMMON_ALLERGIES = [
  // Hewani
  { id: "susu", name: "Susu Sapi", category: "Hewani" },
  { id: "susu_kambing", name: "Susu Kambing", category: "Hewani" },
  { id: "telur_ayam", name: "Telur Ayam", category: "Hewani" },
  { id: "telur_bebek", name: "Telur Bebek", category: "Hewani" },
  { id: "daging_sapi", name: "Daging Sapi", category: "Hewani" },
  { id: "daging_ayam", name: "Daging Ayam", category: "Hewani" },
  { id: "gelatin", name: "Gelatin", category: "Hewani" },

  // Seafood
  { id: "ikan", name: "Ikan", category: "Seafood" },
  { id: "salmon", name: "Salmon", category: "Seafood" },
  { id: "tuna", name: "Tuna", category: "Seafood" },
  { id: "kerang", name: "Kerang", category: "Seafood" },
  { id: "udang", name: "Udang", category: "Seafood" },
  { id: "kepiting", name: "Kepiting", category: "Seafood" },
  { id: "cumi", name: "Cumi-cumi", category: "Seafood" },
  { id: "lobster", name: "Lobster", category: "Seafood" },

  // Kacang-kacangan
  { id: "kacang_tanah", name: "Kacang Tanah", category: "Kacang-kacangan" },
  { id: "kacang_almond", name: "Kacang Almond", category: "Kacang-kacangan" },
  { id: "kacang_mete", name: "Kacang Mete", category: "Kacang-kacangan" },
  { id: "kacang_kenari", name: "Kacang Kenari", category: "Kacang-kacangan" },
  { id: "kacang_hazelnut", name: "Kacang Hazelnut", category: "Kacang-kacangan" },
  { id: "kacang_pistachio", name: "Kacang Pistachio", category: "Kacang-kacangan" },
  { id: "kacang_brazil", name: "Kacang Brazil", category: "Kacang-kacangan" },
  { id: "kedelai", name: "Kedelai", category: "Kacang-kacangan" },
  { id: "kacang_hijau", name: "Kacang Hijau", category: "Kacang-kacangan" },

  // Biji-bijian & Gluten
  { id: "gandum", name: "Gandum (Gluten)", category: "Biji-bijian" },
  { id: "barley", name: "Barley (Jelai)", category: "Biji-bijian" },
  { id: "rye", name: "Rye (Gandum Hitam)", category: "Biji-bijian" },
  { id: "oat", name: "Oat", category: "Biji-bijian" },
  { id: "jagung", name: "Jagung", category: "Biji-bijian" },
  { id: "beras", name: "Beras", category: "Biji-bijian" },
  { id: "wijen", name: "Wijen", category: "Biji-bijian" },

  // Buah-buahan
  { id: "stroberi", name: "Stroberi", category: "Buah-buahan" },
  { id: "kiwi", name: "Kiwi", category: "Buah-buahan" },
  { id: "nanas", name: "Nanas", category: "Buah-buahan" },
  { id: "mangga", name: "Mangga", category: "Buah-buahan" },
  { id: "pisang", name: "Pisang", category: "Buah-buahan" },
  { id: "alpukat", name: "Alpukat", category: "Buah-buahan" },
  { id: "jeruk", name: "Jeruk", category: "Buah-buahan" },

  // Sayuran
  { id: "tomat", name: "Tomat", category: "Sayuran" },
  { id: "seledri", name: "Seledri", category: "Sayuran" },
  { id: "wortel", name: "Wortel", category: "Sayuran" },
  { id: "kentang", name: "Kentang", category: "Sayuran" },
  { id: "terong", name: "Terong", category: "Sayuran" },
  { id: "bayam", name: "Bayam", category: "Sayuran" },

  // Bumbu & Perasa
  { id: "mustard", name: "Mustard", category: "Bumbu & Perasa" },
  { id: "bawang_putih", name: "Bawang Putih", category: "Bumbu & Perasa" },
  { id: "bawang_merah", name: "Bawang Merah", category: "Bumbu & Perasa" },
  { id: "cabai", name: "Cabai", category: "Bumbu & Perasa" },
  { id: "msg", name: "MSG", category: "Bumbu & Perasa" },
  { id: "merica", name: "Merica", category: "Bumbu & Perasa" },

  // Pengawet & Aditif
  { id: "sulfite", name: "Sulfit", category: "Pengawet & Aditif" },
  { id: "nitrat", name: "Nitrat/Nitrit", category: "Pengawet & Aditif" },
  { id: "benzoat", name: "Benzoat", category: "Pengawet & Aditif" },
  { id: "tartrazine", name: "Tartrazine (Pewarna Kuning)", category: "Pengawet & Aditif" },

  // Lainnya
  { id: "cokelat", name: "Cokelat", category: "Lainnya" },
  { id: "madu", name: "Madu", category: "Lainnya" },
  { id: "kafein", name: "Kafein", category: "Lainnya" },
  { id: "alkohol", name: "Alkohol", category: "Lainnya" },
  { id: "lateks", name: "Lateks (Cross-reaction)", category: "Lainnya" },
]

const SEVERITY_OPTIONS = [
  { value: "Ringan", label: "Ringan", description: "Gejala ringan seperti gatal atau ruam kecil" },
  { value: "Sedang", label: "Sedang", description: "Gejala sedang seperti bengkak atau gangguan pencernaan" },
  { value: "Berat", label: "Berat", description: "Reaksi parah, risiko anafilaksis" },
]

interface SelectedAllergy {
  id: string
  name: string
  severity: string
}

const STORAGE_KEY = "allergen-scanner-allergies"
const ONBOARDING_KEY = "allergen-scanner-onboarded"

interface AllergySettingsModalProps {
  isOpen: boolean
  onClose: (allergies: SelectedAllergy[]) => void
  isFirstTime?: boolean
}

export function AllergySettingsModal({ isOpen, onClose, isFirstTime = false }: AllergySettingsModalProps) {
  const [step, setStep] = useState(1)
  const [selectedAllergies, setSelectedAllergies] = useState<SelectedAllergy[]>([])
  const [currentAllergy, setCurrentAllergy] = useState<{ id: string; name: string } | null>(null)
  const [initialAllergies, setInitialAllergies] = useState<SelectedAllergy[]>([])
  const [customAllergyName, setCustomAllergyName] = useState("")
  const [showCustomInput, setShowCustomInput] = useState(false)

  // Load existing allergies from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setSelectedAllergies(parsed)
        setInitialAllergies(parsed) // Simpan data awal
      } catch (e) {
        console.error("Failed to parse stored allergies:", e)
      }
    }
  }, [])

  const handleSelectAllergy = (allergy: { id: string; name: string }) => {
    const exists = selectedAllergies.find((a) => a.id === allergy.id)
    if (exists) {
      setSelectedAllergies(selectedAllergies.filter((a) => a.id !== allergy.id))
    } else {
      setCurrentAllergy(allergy)
      setStep(2)
    }
  }

  const handleSelectSeverity = (severity: string) => {
    if (currentAllergy) {
      setSelectedAllergies([
        ...selectedAllergies,
        { id: currentAllergy.id, name: currentAllergy.name, severity },
      ])
      setCurrentAllergy(null)
      setStep(1)
      setShowCustomInput(false)
      setCustomAllergyName("")
    }
  }

  const handleAddCustomAllergy = () => {
    if (customAllergyName.trim()) {
      const customId = `custom_${Date.now()}`
      setCurrentAllergy({ id: customId, name: customAllergyName.trim() })
      setStep(2)
    }
  }

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedAllergies))
    localStorage.setItem(ONBOARDING_KEY, "true")
    onClose(selectedAllergies)
  }

  const handleCancel = () => {
    // Buang pilihan baru, kembalikan ke data awal dari localStorage
    if (isFirstTime) {
      // Jika first time, tetap tandai sebagai sudah onboarding
      localStorage.setItem(ONBOARDING_KEY, "true")
    }
    // Reset state ke data awal
    setSelectedAllergies(initialAllergies)
    onClose(initialAllergies)
  }

  // Group allergies by category
  const groupedAllergies = COMMON_ALLERGIES.reduce(
    (acc, allergy) => {
      if (!acc[allergy.category]) {
        acc[allergy.category] = []
      }
      acc[allergy.category].push(allergy)
      return acc
    },
    {} as Record<string, typeof COMMON_ALLERGIES>
  )

  return (
    <Modal isOpen={isOpen} >
      <ModalContent
        isKeyboardDismissDisabled
        size="xl"
        closeButton={false}
      >
        {step === 1 ? (
          <>
            <ModalHeader>
              <ModalTitle>{isFirstTime ? "Selamat Datang" : "Pengaturan Alergi"}</ModalTitle>
              <ModalDescription>
                {isFirstTime
                  ? "Beritahu kami alergi makanan Anda agar kami dapat memberikan peringatan yang lebih akurat"
                  : "Kelola daftar alergi makanan Anda"}
              </ModalDescription>
            </ModalHeader>
            <ModalBody className="space-y-4">
              {/* Selected allergies */}
              {selectedAllergies.length > 0 && (
                <div className="rounded-lg border bg-secondary/50 p-3">
                  <p className="mb-2 font-medium text-sm">Alergi yang dipilih</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedAllergies.map((allergy) => (
                      <Badge
                        key={allergy.id}
                        intent={
                          allergy.severity === "Berat"
                            ? "danger"
                            : allergy.severity === "Sedang"
                              ? "warning"
                              : "secondary"
                        }
                        isCircle={false}
                        className="cursor-pointer"
                        onClick={() =>
                          setSelectedAllergies(selectedAllergies.filter((a) => a.id !== allergy.id))
                        }
                      >
                        {allergy.name} ({allergy.severity}) <IconCircleX />
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {/* Allergy selection */}
              <div className="space-y-4">
                {Object.entries(groupedAllergies).map(([category, allergies]) => (
                  <div key={category}>
                    <p className="mb-2 font-medium text-muted-fg text-sm">{category}</p>
                    <div className="flex flex-wrap gap-2">
                      {allergies.map((allergy) => {
                        const isSelected = selectedAllergies.some((a) => a.id === allergy.id)
                        return (
                          <Button
                            key={allergy.id}
                            onClick={() => handleSelectAllergy(allergy)}
                            intent={isSelected ? "primary" : "outline"}
                            size="sm"
                          >
                            {allergy.name}
                          </Button>
                        )
                      })}
                    </div>
                  </div>
                ))}

                {/* Custom Allergen Section */}
                <div>
                  <p className="mb-2 font-medium text-muted-fg text-sm">Tambah Lainnya</p>
                  {!showCustomInput ? (
                    <Button
                      intent="outline"
                      size="sm"
                      onClick={() => setShowCustomInput(true)}
                    >
                      + Tambah Alergi Lainnya
                    </Button>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customAllergyName}
                        onChange={(e) => setCustomAllergyName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleAddCustomAllergy()
                          }
                        }}
                        placeholder="Nama alergi..."
                        className="flex-1 rounded-lg border border-border bg-bg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                        autoFocus
                      />
                      <Button
                        size="sm"
                        onPress={handleAddCustomAllergy}
                        isDisabled={!customAllergyName.trim()}
                      >
                        Tambah
                      </Button>
                      <Button
                        size="sm"
                        intent="outline"
                        onPress={() => {
                          setShowCustomInput(false)
                          setCustomAllergyName("")
                        }}
                      >
                        Batal
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button intent="outline" onPress={handleCancel}>
                {isFirstTime ? "Lewati" : "Batal"}
              </Button>
              <Button onPress={handleSave} isDisabled={selectedAllergies.length === 0}>
                Simpan
              </Button>
            </ModalFooter>
          </>
        ) : (
          <>
            <ModalHeader>
              <ModalTitle>Tingkat Keparahan</ModalTitle>
              <ModalDescription>
                Seberapa parah reaksi alergi Anda terhadap <strong>{currentAllergy?.name}</strong>?
              </ModalDescription>
            </ModalHeader>
            <ModalBody className="space-y-3">
              {SEVERITY_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  intent="outline"
                  className="flex flex-col items-start gap-1 text-left"
                  onPress={() => handleSelectSeverity(option.value)}
                >
                  <span className="font-medium">{option.label}</span>
                  <span className="text-muted-fg text-sm">{option.description}</span>
                </Button>
              ))}
            </ModalBody>
            <ModalFooter>
              <Button
                intent="outline"
                onPress={() => {
                  setCurrentAllergy(null)
                  setStep(1)
                }}
              >
                Kembali
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  )
}

// Export storage keys for use in other components
export { STORAGE_KEY, ONBOARDING_KEY }
export type { SelectedAllergy }
