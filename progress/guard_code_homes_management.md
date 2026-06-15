## Re-verificación OBS-2 (validación email cliente)
- Estado: RESUELTO
- Implementación encontrada: En `inviteMember()` (líneas 236-240) se aplica la regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` antes de llamar al backend; si el formato no es válido se muestra toast de advertencia y el método retorna sin llamar al servicio. El botón "Invitar" también permanece deshabilitado mientras `inviteEmail` esté vacío (`[disabled]="!inviteEmail || isInviting()"`).
- Veredicto OBS-2: ✅
