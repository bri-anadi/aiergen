"use client"

import { IconFileText } from "@intentui/icons"
import type { DropEvent } from "@react-types/shared"
import { useState } from "react"
import { isFileDropItem } from "react-aria-components"
import { DropZone } from "@/components/ui/drop-zone"
import { Description } from "@/components/ui/field"
import { FileTrigger } from "@/components/ui/file-trigger"

interface ImageUploadProps {
  onImageSelect?: (imageData: string) => void
}

export function ImageUpload({ onImageSelect }: ImageUploadProps) {
  const [droppedImage, setDroppedImage] = useState<string | undefined>(undefined)

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsDataURL(file)
      reader.onload = () => resolve(reader.result as string)
      reader.onerror = (error) => reject(error)
    })
  }

  const onDropHandler = async (e: DropEvent) => {
    const item = e.items
      .filter(isFileDropItem)
      .find((item) => item.type === "image/jpeg" || item.type === "image/png")
    if (item) {
      const file = await item.getFile()
      const base64 = await convertToBase64(file)
      setDroppedImage(URL.createObjectURL(file))
      onImageSelect?.(base64)
    }
  }

  const onSelectHandler = async (e: any) => {
    if (e) {
      const files = Array.from([...e]) as File[]
      const item = files[0]

      if (item) {
        const base64 = await convertToBase64(item)
        setDroppedImage(URL.createObjectURL(item))
        onImageSelect?.(base64)
      }
    }
  }

  return (
    <DropZone
      getDropOperation={(types) =>
        types.has("image/jpeg") || types.has("image/png") ? "copy" : "cancel"
      }
      onDrop={onDropHandler}
      className="min-h-[200px] sm:min-h-[300px] lg:min-h-[400px]"
    >
      {droppedImage ? (
        <div className="flex h-full items-center justify-center p-4">
          <img
            alt="Produk makanan yang diupload"
            src={droppedImage}
            className="max-h-[300px] w-full object-contain sm:max-h-[400px] lg:max-h-[500px]"
          />
        </div>
      ) : (
        <div className="grid space-y-3 py-8 sm:space-y-4 sm:py-12">
          <div className="mx-auto grid size-12 place-content-center rounded-full border bg-secondary/70 group-drop-target:border-primary/70 group-drop-target:bg-primary/20 sm:size-16">
            <IconFileText className="size-5 sm:size-6" />
          </div>
          <div className="flex justify-center">
            <FileTrigger
              acceptedFileTypes={["image/png", "image/jpeg"]}
              allowsMultiple={false}
              onSelect={onSelectHandler}
            >
              Upload Gambar
            </FileTrigger>
          </div>
          <Description className="text-center text-xs sm:text-sm">
            Atau seret dan lepas file PNG, JPG hingga 10MB
          </Description>
        </div>
      )}
      <input type="hidden" name="image" value={droppedImage || ""} />
    </DropZone>
  )
}
