import { expect, it } from 'vitest';
import { chooseProfession } from '../src/packs/professions.js';
import { isAdditionalSoftwareTitle } from '../src/packs/softwareTitles.js';

it.each([
  'AI agent & automation developer',
  'Certified Vue / Nuxt developer',
  'Developer (C, Python, embedded)',
  'Fullstack developer, Next.js + MongoDB',
  'MERN stack developer (AI/ML interest)',
  'Python developer / junior machine learning engineer',
  'Shopify developer | senior developer',
  'Software and DevOps developer',
  'Software and fullstack developer',
  'Web and digital systems developer',
  'Webmaster / web dev',
  'Computer engineering graduate 2019, machine learning engineer, Python developer',
  'Programador junior',
  'Dot Net devoloper',
  'Pythoon developer',
  'React developer / frone-end developer',
  'Sofware developer, web & app developer (React Native)',
  'Staff softrware developer',
  'Web developper',
])('recognizes the software role in %s', job => {
  expect(chooseProfession('sample', job)).toBe('developer');
});

it.each([
  'Business developper',
  'Developer relations',
  'Certified Vue & Nuxt',
  'AI agent automation',
  'Computer engineering graduate 2019',
  'Python developer / junior recruiter',
  'Programador junior / manager',
  'Webmaster / web dev / sales',
  'Fullstack developer, Next.js, recruiter',
])('keeps ambiguous or mixed titles neutral for %s', job => {
  expect(chooseProfession('sample', job)).toBeUndefined();
});

it('does not add a generic developer rule beyond the existing profession ID', () => {
  expect(isAdditionalSoftwareTitle('developer')).toBe(false);
  expect(isAdditionalSoftwareTitle('developper')).toBe(false);
});
