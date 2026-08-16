'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'

export async function login(formData: FormData) {
  const supabase = await createClient()

  // Map username to a fake email for Supabase Auth
  const username = formData.get('username') as string
  const password = formData.get('password') as string
  const email = `${username.toLowerCase().replace(/\s+/g, '')}@studyrace.local`

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { error: 'Invalid username or password' }
  }

  revalidatePath('/', 'layout')
  redirect('/')
}
