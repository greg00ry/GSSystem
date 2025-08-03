"use client";

import React, { useState, useEffect } from 'react';
import ServiceRequestForm, { ServiceRequestData } from '../components/ServiceRequestForm';
import InventoryManager, { InventoryItem } from '../components/InventoryManager';
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/main");
  }, [router]);
  return null;
}
