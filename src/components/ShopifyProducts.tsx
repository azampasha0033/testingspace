import { useState } from "react";
import { useShopifyProducts } from "@/hooks/useShopifyProducts";
import { getCurrentClientId } from "@/utils/roleUtils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { RefreshCw, Eye, Package, Search } from "lucide-react";
import { ShopifyProduct, ProductVariant } from "@/services/shopifyProductService";
import { format } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { CompactPagination } from "@/components/ui/compact-pagination";

export const ShopifyProducts = () => {
  const clientId = getCurrentClientId();
  const { products, loading, refreshing, refreshFromShopify } = useShopifyProducts(clientId);
  const [selectedProduct, setSelectedProduct] = useState<ShopifyProduct | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const handleViewDetails = (product: ShopifyProduct) => {
    setSelectedProduct(product);
    setIsDetailDialogOpen(true);
  };

  const filteredProducts = products.filter((product) => {
    const searchLower = searchQuery.toLowerCase();
    return (
      product.title?.toLowerCase().includes(searchLower) ||
      product.handle?.toLowerCase().includes(searchLower) ||
      product.status?.toLowerCase().includes(searchLower) ||
      product.description?.toLowerCase().includes(searchLower) ||
      product.variants.some((variant) =>
        (variant.sku || '').toLowerCase().includes(searchLower) ||
        (variant.title || '').toLowerCase().includes(searchLower)
      )
    );
  });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const getStatusColor = (status: string) => {
    return status === "ACTIVE" ? "default" : "secondary";
  };

  if (!clientId) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Shopify Products</CardTitle>
          <CardDescription>Client ID not found. Please log in again.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Shopify Products
              </CardTitle>
              <CardDescription className="mt-2">
                Manage and sync your Shopify product catalog ({filteredProducts.length} of {products.length} products)
              </CardDescription>
            </div>
            <Button
              onClick={refreshFromShopify}
              disabled={refreshing || loading}
              className="w-full sm:w-auto"
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
              {refreshing ? "Syncing..." : "Refresh from Shopify"}
            </Button>
          </div>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products by title, handle, SKU, status, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No products found</p>
              <p className="text-sm text-muted-foreground mt-2">
                Click "Refresh from Shopify" to sync your products
              </p>
            </div>
          ) : (
            <div className="rounded-md border overflow-hidden">
              <ScrollArea className="h-[600px]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead className="hidden md:table-cell">Handle</TableHead>
                      <TableHead className="hidden lg:table-cell">Status</TableHead>
                      <TableHead className="hidden xl:table-cell">Variants</TableHead>
                      <TableHead className="hidden lg:table-cell">Created</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No products found matching "{searchQuery}"
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedProducts.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-medium">
                          <div className="space-y-1">
                            <div>{product.title}</div>
                            <div className="text-xs text-muted-foreground lg:hidden">
                              {product.handle}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {product.handle}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <Badge variant={getStatusColor(product.status)}>
                            {product.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden xl:table-cell">
                          {product.variants.length} variant(s)
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          {format(new Date(product.createdAt), "MMM dd, yyyy")}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewDetails(product)}
                          >
                            <Eye className="h-4 w-4" />
                            <span className="ml-2 hidden sm:inline">View</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                    ))
                  )}
                </TableBody>
                </Table>
              </ScrollArea>
            </div>
          )}
          {filteredProducts.length > 0 && (
            <div className="flex justify-center mt-4">
              <CompactPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Product Detail Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedProduct?.title}</DialogTitle>
            <DialogDescription>Product Details</DialogDescription>
          </DialogHeader>
          
          {selectedProduct && (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Product ID</label>
                  <p className="text-sm break-all">{selectedProduct.id}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Handle</label>
                  <p className="text-sm">{selectedProduct.handle}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div className="mt-1">
                    <Badge variant={getStatusColor(selectedProduct.status)}>
                      {selectedProduct.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Total Variants</label>
                  <p className="text-sm">{selectedProduct.variants.length}</p>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Description</label>
                <p className="text-sm mt-1 whitespace-pre-wrap">{selectedProduct.description}</p>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Created At</label>
                  <p className="text-sm">{format(new Date(selectedProduct.createdAt), "PPpp")}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Updated At</label>
                  <p className="text-sm">{format(new Date(selectedProduct.updatedAt), "PPpp")}</p>
                </div>
              </div>

              {/* Variants */}
              <div>
                <label className="text-sm font-medium text-muted-foreground mb-3 block">
                  Product Variants ({selectedProduct.variants.length})
                </label>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead className="hidden sm:table-cell">SKU</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead className="hidden md:table-cell">Available</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {selectedProduct.variants.map((variant: ProductVariant) => (
                        <TableRow key={variant.id}>
                          <TableCell>{variant.title}</TableCell>
                          <TableCell className="hidden sm:table-cell">{variant.sku}</TableCell>
                          <TableCell className="font-medium">${variant.price}</TableCell>
                          <TableCell className="hidden md:table-cell">
                            <Badge variant={variant.availableForSale ? "default" : "secondary"}>
                              {variant.availableForSale ? "Yes" : "No"}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};
