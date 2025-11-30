"use client"

import { useState, useEffect } from "react"
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalBody,
} from "@/components/ui/modal"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader } from "@/components/ui/loader"

interface AllergenDetail {
  name: string
  nutrients: Array<{ name: string; amount: string; benefit: string }>
  benefits: string[]
  risks: string[]
  similar_foods: string[]
  common_uses: string[]
}

interface AllergenDetailModalProps {
  isOpen: boolean
  onClose: () => void
  allergenName: string
  cache: Map<string, AllergenDetail>
  onCacheUpdate: (allergenName: string, data: AllergenDetail) => void
}

export function AllergenDetailModal({
  isOpen,
  onClose,
  allergenName,
  cache,
  onCacheUpdate
}: AllergenDetailModalProps) {
  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<AllergenDetail | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && allergenName) {
      // Check cache first
      const cachedData = cache.get(allergenName)
      if (cachedData) {
        setDetail(cachedData)
        setLoading(false)
      } else {
        fetchAllergenDetail()
      }
    }
  }, [isOpen, allergenName, cache])

  const fetchAllergenDetail = async () => {
    setLoading(true)
    setError(null)

    try {
      const response = await fetch("/api/allergen-detail", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ allergenName }),
      })

      if (!response.ok) {
        throw new Error("Failed to fetch allergen details")
      }

      const data = await response.json()
      setDetail(data)
      // Update cache
      onCacheUpdate(allergenName, data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onClose}>
      <ModalContent size="lg">
        <ModalHeader>
          <ModalTitle>{allergenName}</ModalTitle>
        </ModalHeader>
        <ModalBody className="max-h-[70vh] space-y-4 pb-8 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader className="size-8" />
            </div>
          ) : error ? (
            <div className="rounded-lg border border-danger bg-danger-subtle p-4 text-danger-subtle-fg">
              <p className="font-semibold text-sm">Kesalahan</p>
              <p className="text-xs">{error}</p>
            </div>
          ) : detail ? (
            <>
              {/* Nutrients */}
              {detail.nutrients && detail.nutrients.length > 0 && (
                <>
                  <CardContent className="space-y-3 px-0">
                    {detail.nutrients.map((nutrient, index) => (
                      <div key={index} className="rounded-lg border p-3 flex flex-col gap-1">
                        <span className="font-semibold text-sm">{nutrient.name}</span>
                        <p className="text-muted-fg text-xs">{nutrient.benefit}</p>
                        <Badge intent="secondary" className="w-fit mt-2" isCircle={false}>{nutrient.amount}</Badge>
                      </div>
                    ))}
                  </CardContent>
                </>
              )}

              {/* Benefits */}
              {detail.benefits && detail.benefits.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Manfaat</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc space-y-2 pl-5">
                      {detail.benefits.map((benefit, index) => (
                        <li key={index} className="text-sm">
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Risks */}
              {detail.risks && detail.risks.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Risiko Alergi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="list-disc space-y-2 pl-5">
                      {detail.risks.map((risk, index) => (
                        <li key={index} className="text-sm">
                          {risk}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )}

              {/* Similar Foods */}
              {detail.similar_foods && detail.similar_foods.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Makanan yang Mengandung {allergenName}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {detail.similar_foods.map((food, index) => (
                        <Badge key={index} intent="outline" isCircle={false}>
                          {food}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Common Uses */}
              {detail.common_uses && detail.common_uses.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Penggunaan Umum</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      {detail.common_uses.map((use, index) => (
                        <Badge key={index} intent="secondary" isCircle={false}>
                          {use}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          ) : null}
        </ModalBody>
      </ModalContent>
    </Modal>
  )
}
