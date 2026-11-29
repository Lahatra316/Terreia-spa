'use server';

import { Resend } from 'resend';
import * as React from 'react';
import { NotificationEmail } from '@/emails/NotificationEmail';

export type ActionState = {
  success: boolean;
  message?: string;
  error?: string;
} | null;

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error('Configuration manquante : RESEND_API_KEY.');
  }
  return new Resend(apiKey);
}

function getEmailConfig() {
  const to = process.env.EMAIL_TO;
  const from = process.env.EMAIL_FROM || 'Terreia Spa <rakotolahatra7@gmail.com>';

  if (!to) {
    throw new Error('Configuration manquante : EMAIL_TO.');
  }

  return { to, from };
}

function getText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function sendNotificationEmail({
  subject,
  props,
}: {
  subject: string;
  props: React.ComponentProps<typeof NotificationEmail>;
}): Promise<ActionState> {
  try {
    const resend = getResendClient();
    const { to, from } = getEmailConfig();

    const { data, error } = await resend.emails.send({
      from,
      to: [to],
      replyTo: props.email,
      subject,
      react: React.createElement(NotificationEmail, props),
    });

    if (error) {
      console.error('Resend a retourné une erreur :', error);
      return {
        success: false,
        error: `L'envoi de l'email a échoué : ${error.message || 'Erreur du service email.'}`,
      };
    }

    console.info('Email envoyé avec Resend. ID :', data?.id);
    return { success: true, message: 'Votre demande a bien été envoyée !' };
  } catch (err) {
    console.error('Erreur lors de l’envoi de notification :', err);
    const message = err instanceof Error ? err.message : 'Erreur inconnue';
    return {
      success: false,
      error: `Impossible d'envoyer la demande. ${message}`,
    };
  }
}

export async function submitForm(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const type = getText(formData, 'type') || 'Newsletter';
  const name = getText(formData, 'name') || 'Inconnu';
  const email = getText(formData, 'email');
  const message = getText(formData, 'message');
  const phone = getText(formData, 'phone');

  if (!isValidEmail(email)) {
    return { success: false, error: 'Veuillez fournir une adresse email valide.' };
  }

  return sendNotificationEmail({
    subject: `Nouvelle demande : ${type}`,
    props: { type, name, email, message, phone },
  });
}

export async function submitReservation(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = getText(formData, 'name');
  const email = getText(formData, 'email');
  const phone = getText(formData, 'phone');
  const treatmentName = getText(formData, 'treatmentName');
  const treatmentPrice = getText(formData, 'treatmentPrice');
  const preferredDate = getText(formData, 'preferredDate');
  const itemType = getText(formData, 'itemType') || 'Prestation';
  const time = getText(formData, 'time');
  const guests = getText(formData, 'guests');
  const message = getText(formData, 'message');

  if (!name || !treatmentName || !preferredDate || !isValidEmail(email)) {
    return {
      success: false,
      error: 'Veuillez vérifier les champs obligatoires (nom, email, prestation et date).',
    };
  }

  const dateAndTime = [preferredDate, time].filter(Boolean).join(' à ');
  const guestInfo = guests ? ` (${guests} personne(s))` : '';
  const fullDate = dateAndTime ? `${dateAndTime}${guestInfo}` : undefined;

  return sendNotificationEmail({
    subject: `Nouvelle réservation : ${treatmentName}`,
    props: {
      type: `Réservation de ${itemType.toLowerCase()}`,
      name,
      email,
      phone,
      treatmentName,
      treatmentPrice,
      preferredDate: fullDate,
      itemType,
      message,
    },
  });
}

export async function submitBespokeRequest(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const firstName = getText(formData, 'firstName');
  const lastName = getText(formData, 'lastName');
  const email = getText(formData, 'email');
  const phone = getText(formData, 'phone');
  const eventType = getText(formData, 'eventType');
  const guestCount = getText(formData, 'guestCount');
  const message = getText(formData, 'message');
  const name = `${firstName} ${lastName}`.trim();

  if (!firstName || !lastName || !isValidEmail(email)) {
    return { success: false, error: 'Veuillez remplir les champs obligatoires avec un email valide.' };
  }

  return sendNotificationEmail({
    subject: `Nouvelle demande sur-mesure : ${eventType || 'Événement'}`,
    props: {
      type: 'Demande sur-mesure',
      name,
      email,
      phone,
      eventType,
      guestCount,
      message,
    },
  });
}

export async function submitTableReservation(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const type = getText(formData, 'type') || 'Réservation de Table';
  const name = getText(formData, 'name');
  const email = getText(formData, 'email');
  const date = getText(formData, 'date');
  const time = getText(formData, 'time');
  const guests = getText(formData, 'guests');
  const message = getText(formData, 'message');

  if (!name || !isValidEmail(email) || !date || !time) {
    return { success: false, error: 'Veuillez remplir les champs obligatoires avec un email valide.' };
  }

  return sendNotificationEmail({
    subject: `Nouvelle demande : ${type} le ${date}`,
    props: {
      type,
      name,
      email,
      message,
      preferredDate: `${date} à ${time}${guests ? ` (${guests} personne(s))` : ''}`,
    },
  });
}

export async function submitContactMessage(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const name = getText(formData, 'name');
  const email = getText(formData, 'email');
  const phone = getText(formData, 'phone');
  const contactReason = getText(formData, 'contactReason');
  const callbackTime = getText(formData, 'callbackTime');
  const message = getText(formData, 'message');

  if (!name || !isValidEmail(email)) {
    return { success: false, error: 'Veuillez remplir les champs obligatoires avec un email valide.' };
  }

  return sendNotificationEmail({
    subject: `Nouveau message de la conciergerie : ${contactReason || 'Contact'}`,
    props: {
      type: 'Message Conciergerie',
      name,
      email,
      phone,
      contactReason,
      callbackTime,
      message,
    },
  });
}
