export interface DailySchedule {
  open: string;
  close: string;
}

export const BUSINESS_TIMEZONE = 'America/Sao_Paulo';

export const businessHours: Record<number, DailySchedule | null> = {
  0: null, // Domingo: fechado
  1: { open: '09:00', close: '19:00' }, // Segunda-feira
  2: { open: '09:00', close: '19:00' }, // Terça-feira
  3: { open: '09:00', close: '19:00' }, // Quarta-feira
  4: { open: '09:00', close: '19:00' }, // Quinta-feira
  5: { open: '09:00', close: '19:00' }, // Sexta-feira
  6: { open: '09:00', close: '17:00' }, // Sábado
};

export interface HolidaySettings {
  defaultClosed: boolean;
  /**
   * Permite cadastrar exceções por data no formato 'YYYY-MM-DD'.
   * Exemplo de funcionamento excepcional:
   * '2026-04-23': { open: '09:00', close: '14:00' }
   * Exemplo de fechamento extraordinário:
   * '2026-12-24': null
   */
  customOverrides: Record<string, DailySchedule | null>;
}

export const holidaySettings: HolidaySettings = {
  defaultClosed: true,
  customOverrides: {},
};
