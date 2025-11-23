import { useState, useEffect } from "react";
import { productService, Product, AddProductsPayload, UpdateProductPayload } from "@/services/productService";
import { useToast } from "@/hooks/use-toast";

export const useProducts = (clientId: string) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const fetchProducts = async () => {
    if (!clientId) return;
    
    setLoading(true);
    try {
      const data = await productService.getProducts(clientId);
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast({
        title: "Error",
        description: "Failed to fetch products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const addProducts = async (productData: Omit<Product, 'clientId' | 'createdAt' | 'updatedAt'>[]) => {
    try {
      const result = await productService.addProducts(clientId, productData);
      
      if (result.success) {
        toast({
          title: "Success",
          description: `${productData.length} product(s) added successfully`,
        });
        await fetchProducts();
      }
    } catch (error) {
      console.error("Error adding products:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add products",
        variant: "destructive",
      });
    }
  };

  const updateProduct = async (productId: string, updates: Omit<UpdateProductPayload, 'clientId'>) => {
    try {
      const result = await productService.updateProduct(clientId, productId, updates);
      
      if (result.success) {
        toast({
          title: "Success",
          description: "Product updated successfully",
        });
        await fetchProducts();
      }
    } catch (error) {
      console.error("Error updating product:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update product",
        variant: "destructive",
      });
    }
  };

  const deleteProduct = async (productId: string) => {
    try {
      const result = await productService.deleteProduct(clientId, productId);
      
      if (result.success) {
        toast({
          title: "Success",
          description: "Product deleted successfully",
        });
        await fetchProducts();
      }
    } catch (error) {
      console.error("Error deleting product:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete product",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [clientId]);

  return {
    products,
    loading,
    fetchProducts,
    addProducts,
    updateProduct,
    deleteProduct,
  };
};
