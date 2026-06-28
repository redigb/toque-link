import { vi, describe, it, expect, beforeEach } from "vitest";
import { db } from "@/lib/db";
import { listProducts, getProduct, createProduct, updateProduct } from "./products";
import { QueryCommand, GetCommand, PutCommand, UpdateCommand } from "@aws-sdk/lib-dynamodb";

// Mockear el cliente db
vi.mock("@/lib/db", () => ({
  db: {
    send: vi.fn(),
  },
}));

describe("Products Repository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("listProducts", () => {
    it("debe retornar la lista de productos de una tienda con todos los atributos", async () => {
      const mockItems = [
        {
          PK: "STORE#test-shop",
          SK: "PRODUCT#01F8MECHJCZFFSPZJ2J5R9222A",
          title: "Producto Test 1",
          price: 120,
          currency: "PEN",
          imageUrl: "http://image1.jpg",
          description: "Descripcion 1",
          category: "Fisico",
          inStock: true,
          ctaText: "Pedir por WhatsApp",
          createdAt: "2026-06-20T00:00:00Z",
        },
      ];

      vi.mocked(db.send).mockResolvedValue({
        Items: mockItems,
      });

      const products = await listProducts("test-shop");

      expect(products).toHaveLength(1);
      expect(products[0]).toEqual({
        id: "01F8MECHJCZFFSPZJ2J5R9222A",
        title: "Producto Test 1",
        price: 120,
        currency: "PEN",
        imageUrl: "http://image1.jpg",
        description: "Descripcion 1",
        category: "Fisico",
        inStock: true,
        ctaText: "Pedir por WhatsApp",
        createdAt: "2026-06-20T00:00:00Z",
      });
      expect(db.send).toHaveBeenCalledTimes(1);
    });
  });

  describe("getProduct", () => {
    it("debe retornar un producto individual con todos sus atributos", async () => {
      const mockItem = {
        PK: "STORE#test-shop",
        SK: "PRODUCT#01F8MECHJCZFFSPZJ2J5R9222A",
        title: "Producto Individual",
        price: 99.9,
        currency: "USD",
        imageUrl: "http://image2.jpg",
        description: "Una descripcion larga",
        category: "Digital",
        inStock: true,
        ctaText: "Descargar Ebook",
        createdAt: "2026-06-20T00:00:00Z",
      };

      vi.mocked(db.send).mockResolvedValue({
        Item: mockItem,
      });

      const product = await getProduct("test-shop", "01F8MECHJCZFFSPZJ2J5R9222A");

      expect(product).toEqual({
        id: "01F8MECHJCZFFSPZJ2J5R9222A",
        title: "Producto Individual",
        price: 99.9,
        currency: "USD",
        imageUrl: "http://image2.jpg",
        description: "Una descripcion larga",
        category: "Digital",
        inStock: true,
        ctaText: "Descargar Ebook",
        createdAt: "2026-06-20T00:00:00Z",
      });
    });
  });

  describe("createProduct", () => {
    it("debe guardar un producto mapeando los atributos universales", async () => {
      vi.mocked(db.send).mockResolvedValue({});

      const productData = {
        title: "Nuevo Producto Digital",
        price: 49,
        currency: "USD",
        imageUrl: "http://s3.com/img.jpg",
        description: "Guia PDF de programacion",
        category: "PDF",
        inStock: true,
        ctaText: "Descargar PDF",
      };

      const result = await createProduct("test-shop", productData);

      expect(result.id).toBeDefined();
      expect(result.createdAt).toBeDefined();
      expect(result.title).toBe(productData.title);
      expect(result.ctaText).toBe(productData.ctaText);

      expect(db.send).toHaveBeenCalledTimes(1);
      const calls = vi.mocked(db.send).mock.calls;
      const command = calls[0][0] as PutCommand;

      expect(command.input.Item).toEqual(
        expect.objectContaining({
          PK: "STORE#test-shop",
          SK: expect.stringContaining("PRODUCT#"),
          title: "Nuevo Producto Digital",
          ctaText: "Descargar PDF",
        })
      );
    });
  });
});
