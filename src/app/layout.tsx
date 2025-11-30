import type { Metadata } from "next"
import { Manrope } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/providers"
import { Toast } from "@/components/ui/toast"

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: {
    default: "Pemindai Alergen",
    template: "%s | Pemindai Alergen",
  },
  description: "Aplikasi pemindai alergen makanan menggunakan AI",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className={`${manrope.className} antialiased`}>
        <Providers>
          <Toast />
          {children}
        </Providers>
      </body>
    </html>
  )
}
