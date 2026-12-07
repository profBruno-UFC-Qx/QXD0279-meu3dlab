import type { PrintersRepository } from "../../modules/printers/printers.repository.ts";
import type { UsersRepository } from "../../modules/users/users.repository.ts";

export type DevPrinter = {
  ownerEmail: string;
  name: string;
  model: string;
  description: string;
  price: number;
  available: boolean;
};

/** Development-only sample printers, owned by the dev users (`dev-users.ts`). */
export const DEV_PRINTERS: readonly DevPrinter[] = [
  {
    ownerEmail: "user@meu3dlab.test",
    name: "Ender do Centro",
    model: "Creality Ender 3 V2",
    description:
      "PLA e PETG. Mesa de 220 x 220 mm. Ótima para peças simples e protótipos.",
    price: 8,
    available: true,
  },
  {
    ownerEmail: "user@meu3dlab.test",
    name: "Prusa da Oficina",
    model: "Prusa MK4",
    description: "Impressões precisas em PLA, PETG e ASA. Bico de 0,4 mm.",
    price: 15,
    available: true,
  },
  {
    ownerEmail: "user@meu3dlab.test",
    name: "Resina Detalhada",
    model: "Anycubic Photon Mono X",
    description:
      "Impressora de resina para miniaturas e peças com muitos detalhes.",
    price: 20,
    available: false,
  },
  {
    ownerEmail: "user@meu3dlab.test",
    name: "Bambu Rápida",
    model: "Bambu Lab P1S",
    description:
      "Câmara fechada, até 4 cores com AMS. Imprime rápido em PLA, PETG e ABS.",
    price: 25,
    available: true,
  },
  {
    ownerEmail: "admin@meu3dlab.test",
    name: "Lab da Universidade",
    model: "Prusa MINI+",
    description: "Pequena e confiável. Mesa de 180 x 180 mm.",
    price: 10,
    available: true,
  },
  {
    ownerEmail: "admin@meu3dlab.test",
    name: "Grandona",
    model: "Creality CR-10 S5",
    description: "Mesa de 500 x 500 mm para peças grandes.",
    price: 30,
    available: true,
  },
  {
    ownerEmail: "admin@meu3dlab.test",
    name: "Voron Turbo",
    model: "Voron 2.4",
    description: "Montada à mão, fechada, ideal para ABS e ASA.",
    price: 22.5,
    available: false,
  },
  {
    ownerEmail: "admin@meu3dlab.test",
    name: "Mini Resina",
    model: "Elegoo Mars 3",
    description: "Resina para joias, dentes e miniaturas.",
    price: 12,
    available: true,
  },
];

/**
 * Creates the missing sample printers. Safe to re-run. Run after `seedDevUsers`,
 * because the owners are looked up by email. Returns how many printers were created.
 */
export async function seedDevPrinters(
  usersRepository: UsersRepository,
  printersRepository: PrintersRepository,
): Promise<number> {
  let created = 0;

  for (const devPrinter of DEV_PRINTERS) {
    const owner = await usersRepository.findByEmail(devPrinter.ownerEmail);
    if (
      await printersRepository.existsByOwnerAndName(owner.id, devPrinter.name)
    )
      continue;

    await printersRepository.create({
      ownerId: owner.id,
      name: devPrinter.name,
      model: devPrinter.model,
      description: devPrinter.description,
      price: devPrinter.price,
      photoUrl: null,
      available: devPrinter.available,
    });
    created++;
  }

  return created;
}
