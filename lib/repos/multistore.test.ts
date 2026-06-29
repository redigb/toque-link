import { vi, describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { listStoresByOwner, updateStoreSubscription } from "./stores";
import { ScanCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

// Mockear el cliente db
vi.mock("@/lib/db", () => ({
  db: {
    send: vi.fn(),
  },
}));

describe("Multistore & Subscription Repository Tests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("listStoresByOwner", () => {
    it("debe retornar la lista de tiendas asociadas al correo del propietario", async () => {
      const mockStores = [
        {
          slug: "tienda-uno",
          name: "Tienda Uno",
          ownerEmail: "owner@test.com",
          plan: "FREE",
        },
        {
          slug: "tienda-dos",
          name: "Tienda Dos",
          ownerEmail: "owner@test.com",
          plan: "PRO",
        }
      ];

      // Simulamos que el ScanCommand de DynamoDB retorna las tiendas
      vi.mocked(db.send).mockResolvedValue({
        Items: mockStores,
      });

      const stores = await listStoresByOwner("owner@test.com");
      
      expect(stores).toHaveLength(2);
      expect(stores[0].slug).toBe("tienda-uno");
      expect(stores[1].slug).toBe("tienda-dos");
      expect(db.send).toHaveBeenCalledTimes(1);

      const calls = vi.mocked(db.send).mock.calls;
      const command = calls[0][0] as ScanCommand;
      expect(command.input.TableName).toBe(env.dynamoTableName);
      expect(command.input.FilterExpression).toContain("ownerEmail = :ownerEmail");
    });

    it("debe retornar un array vacio si el propietario no tiene tiendas", async () => {
      vi.mocked(db.send).mockResolvedValue({
        Items: [],
      });

      const stores = await listStoresByOwner("empty@test.com");
      expect(stores).toHaveLength(0);
      expect(db.send).toHaveBeenCalledTimes(1);
    });
  });

  describe("updateStoreSubscription", () => {
    it("debe actualizar la suscripcion de la tienda a PRO de forma correcta", async () => {
      vi.mocked(db.send).mockResolvedValue({});

      await updateStoreSubscription("tienda-uno", "active", "PRO", "sub_test_123");

      expect(db.send).toHaveBeenCalledTimes(1);
      const calls = vi.mocked(db.send).mock.calls;
      const command = calls[0][0] as UpdateCommand;

      expect(command.input.TableName).toBe(env.dynamoTableName);
      expect(command.input.Key).toEqual({
        PK: "STORE#tienda-uno",
        SK: "CONFIG",
      });
      expect(command.input.ExpressionAttributeValues).toEqual(
        expect.objectContaining({
          ":status": "active",
          ":plan": "PRO",
          ":subId": "sub_test_123",
        })
      );
    });
  });
});
