import { vi, describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { getStore, createStore, incrementVisitCount } from "./stores";
import { GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

// Mockear el cliente db
vi.mock("@/lib/db", () => ({
  db: {
    send: vi.fn(),
  },
}));

describe("Stores Repository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getStore", () => {
    it("debe retornar la configuración de la tienda si existe", async () => {
      const mockStoreData = {
        PK: "STORE#test-shop",
        SK: "CONFIG",
        slug: "test-shop",
        name: "Test Shop",
        ownerEmail: "owner@test.com",
        plan: "FREE" as const,
        theme: {
          accentColor: "#3b82f6",
          cardStyle: "glass" as const,
          welcomeMsg: "Bienvenidos",
        },
        visitCount: 10,
        createdAt: "2026-06-20T00:00:00Z",
      };

      vi.mocked(db.send).mockResolvedValue({
        Item: mockStoreData,
      });

      const store = await getStore("test-shop");
      expect(store).toEqual(mockStoreData);
      expect(db.send).toHaveBeenCalledTimes(1);
    });

    it("debe retornar null si la tienda no existe", async () => {
      vi.mocked(db.send).mockResolvedValue({
        Item: undefined,
      });

      const store = await getStore("non-existent");
      expect(store).toBeNull();
    });
  });

  describe("createStore", () => {
    it("debe guardar la tienda con los valores por defecto", async () => {
      vi.mocked(db.send).mockResolvedValue({});

      await createStore("new-shop", "user@test.com", "New Shop");

      expect(db.send).toHaveBeenCalledTimes(1);
      const calls = vi.mocked(db.send).mock.calls;
      const command = calls[0][0] as PutCommand;

      expect(command.input.TableName).toBe(env.dynamoTableName);
      expect(command.input.Item).toEqual(
        expect.objectContaining({
          PK: "STORE#new-shop",
          SK: "CONFIG",
          slug: "new-shop",
          name: "New Shop",
          ownerEmail: "user@test.com",
          plan: "FREE",
          visitCount: 0,
        })
      );
    });
  });

  describe("incrementVisitCount", () => {
    it("debe enviar el comando UpdateCommand para añadir 1 a visitCount", async () => {
      vi.mocked(db.send).mockResolvedValue({});

      await incrementVisitCount("test-shop");

      expect(db.send).toHaveBeenCalledTimes(1);
      const calls = vi.mocked(db.send).mock.calls;
      const command = calls[0][0] as UpdateCommand;

      expect(command.input.UpdateExpression).toBe("ADD visitCount :one");
      expect(command.input.ExpressionAttributeValues).toEqual({
        ":one": 1,
      });
    });
  });
});
