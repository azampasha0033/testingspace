import { useState } from "react";
import { Plus, Pencil, Trash2, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useProducts } from "@/hooks/useProducts";
import { CURRENCIES, formatPrice } from "@/utils/currencies";
import { Product } from "@/services/productService";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";

interface ProductsManagerProps {
  clientId: string;
}

export const ProductsManager = ({ clientId }: ProductsManagerProps) => {
  const { products, loading, addProducts, updateProduct, deleteProduct } = useProducts(clientId);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Form state for adding product
  const [newProduct, setNewProduct] = useState({
    id: "",
    name: "",
    price: "",
    quantity: "1",
    currency: "USD",
  });

  // Form state for editing product
  const [editForm, setEditForm] = useState({
    name: "",
    price: "",
    currency: "",
  });

  const handleAddProduct = async () => {
    if (!newProduct.id || !newProduct.name || !newProduct.price) {
      return;
    }

    await addProducts([
      {
        id: newProduct.id,
        name: newProduct.name,
        price: parseFloat(newProduct.price),
        quantity: parseInt(newProduct.quantity) || 1,
        currency: newProduct.currency,
      },
    ]);

    setIsAddDialogOpen(false);
    setNewProduct({ id: "", name: "", price: "", quantity: "1", currency: "USD" });
  };

  const handleEditProduct = async () => {
    if (!selectedProduct || !editForm.name || !editForm.price) {
      return;
    }

    await updateProduct(selectedProduct.id, {
      name: editForm.name,
      price: parseFloat(editForm.price),
      currency: editForm.currency,
    });

    setIsEditDialogOpen(false);
    setSelectedProduct(null);
  };

  const handleDeleteProduct = async () => {
    if (!selectedProduct) return;

    await deleteProduct(selectedProduct.id);
    setIsDeleteDialogOpen(false);
    setSelectedProduct(null);
  };

  const openEditDialog = (product: Product) => {
    setSelectedProduct(product);
    setEditForm({
      name: product.name,
      price: product.price.toString(),
      currency: product.currency,
    });
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (product: Product) => {
    setSelectedProduct(product);
    setIsDeleteDialogOpen(true);
  };

  return (
    <div className="space-y-3 sm:space-y-4 p-3 sm:p-4 md:p-6">
      <div className="flex flex-col gap-3 sm:gap-4">
        <div>
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold flex items-center gap-2">
            <Package className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
            Products
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Manage your WhatsApp products catalog
          </p>
        </div>

        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gradient-primary h-9 sm:h-10 text-xs sm:text-sm w-full sm:w-auto">
              <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
              Add Product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] w-[95vw] overflow-y-auto p-4 sm:p-6">
            <DialogHeader>
              <DialogTitle className="text-base sm:text-lg md:text-xl">Add New Product</DialogTitle>
              <DialogDescription className="text-xs sm:text-sm">Add a new product to your WhatsApp catalog</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="productId" className="text-xs sm:text-sm">Product ID</Label>
                <Input
                  id="productId"
                  placeholder="e.g., 25055984814062476"
                  value={newProduct.id}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, id: e.target.value }))}
                  className="h-9 sm:h-10 text-xs sm:text-sm"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="name" className="text-xs sm:text-sm">Product Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Pro Plan"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, name: e.target.value }))}
                  className="h-9 sm:h-10 text-xs sm:text-sm"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="price" className="text-xs sm:text-sm">Price</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="e.g., 3000"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, price: e.target.value }))}
                  className="h-9 sm:h-10 text-xs sm:text-sm"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="quantity" className="text-xs sm:text-sm">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  placeholder="1"
                  value={newProduct.quantity}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, quantity: e.target.value }))}
                  className="h-9 sm:h-10 text-xs sm:text-sm"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="currency" className="text-xs sm:text-sm">Currency</Label>
                <Select value={newProduct.currency} onValueChange={(value) => setNewProduct(prev => ({ ...prev, currency: value }))}>
                  <SelectTrigger className="h-9 sm:h-10 text-xs sm:text-sm">
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((currency) => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.symbol} {currency.name} ({currency.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="h-9 sm:h-10 text-xs sm:text-sm w-full sm:w-auto">
                Cancel
              </Button>
              <Button onClick={handleAddProduct} className="h-9 sm:h-10 text-xs sm:text-sm w-full sm:w-auto">Add Product</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Products Display */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-base sm:text-lg md:text-xl">Your Products</CardTitle>
          <CardDescription className="text-xs sm:text-sm">View and manage all your WhatsApp products</CardDescription>
        </CardHeader>
        <CardContent className="p-0 sm:p-6 sm:pt-0">
          {loading ? (
            <div className="text-center py-8 text-xs sm:text-sm text-muted-foreground">Loading products...</div>
          ) : products.length === 0 ? (
            <div className="text-center py-8 sm:py-12 px-4">
              <Package className="w-10 h-10 sm:w-12 sm:h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-xs sm:text-sm text-muted-foreground mb-4">No products found</p>
              <Button onClick={() => setIsAddDialogOpen(true)} className="h-9 sm:h-10 text-xs sm:text-sm">
                <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                Add Your First Product
              </Button>
            </div>
          ) : (
            <>
              {/* Mobile Card View */}
              <div className="md:hidden space-y-3 p-3">
                {products.map((product) => (
                  <Card key={product.id} className="overflow-hidden">
                    <CardContent className="p-3 sm:p-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm truncate">{product.name}</h3>
                            <p className="text-xs text-muted-foreground font-mono truncate">{product.id}</p>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <Button variant="ghost" size="sm" onClick={() => openEditDialog(product)} className="h-8 w-8 p-0">
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => openDeleteDialog(product)} className="h-8 w-8 p-0">
                              <Trash2 className="w-3.5 h-3.5 text-destructive" />
                            </Button>
                          </div>
                        </div>
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-medium">{formatPrice(product.price, product.currency)}</span>
                          <span className="text-muted-foreground">{product.currency}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Desktop Table View */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Currency</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product) => (
                      <TableRow key={product.id}>
                        <TableCell className="font-mono text-sm">{product.id}</TableCell>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell>{formatPrice(product.price, product.currency)}</TableCell>
                        <TableCell>{product.currency}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button variant="ghost" size="sm" onClick={() => openEditDialog(product)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => openDeleteDialog(product)}>
                              <Trash2 className="w-4 h-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] w-[95vw] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg md:text-xl">Edit Product</DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">Update product information</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name" className="text-xs sm:text-sm">Product Name</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                className="h-9 sm:h-10 text-xs sm:text-sm"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-price" className="text-xs sm:text-sm">Price</Label>
              <Input
                id="edit-price"
                type="number"
                value={editForm.price}
                onChange={(e) => setEditForm(prev => ({ ...prev, price: e.target.value }))}
                className="h-9 sm:h-10 text-xs sm:text-sm"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-currency" className="text-xs sm:text-sm">Currency</Label>
              <Select value={editForm.currency} onValueChange={(value) => setEditForm(prev => ({ ...prev, currency: value }))}>
                <SelectTrigger className="h-9 sm:h-10 text-xs sm:text-sm">
                  <SelectValue placeholder="Select currency" />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCIES.map((currency) => (
                    <SelectItem key={currency.code} value={currency.code}>
                      {currency.symbol} {currency.name} ({currency.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} className="h-9 sm:h-10 text-xs sm:text-sm w-full sm:w-auto">
              Cancel
            </Button>
            <Button onClick={handleEditProduct} className="h-9 sm:h-10 text-xs sm:text-sm w-full sm:w-auto">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{selectedProduct?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProduct} className="bg-destructive hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
