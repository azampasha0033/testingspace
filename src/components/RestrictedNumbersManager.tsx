import { useState, useRef } from "react";
import { useRestrictedNumbers } from "@/hooks/useRestrictedNumbers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Upload, Plus, Trash2, Loader2, Ban, Download } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { format } from "date-fns";

export function RestrictedNumbersManager() {
  const {
    restrictedNumbers,
    isLoading,
    uploadCSV,
    addRestrictedNumber,
    deleteRestrictedNumber,
    isUploading,
    isAdding,
    isDeleting,
  } = useRestrictedNumbers();

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [reason, setReason] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      uploadCSV(file);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleAddNumber = () => {
    if (!phoneNumber.trim()) return;

    addRestrictedNumber(
      { phoneNumber: phoneNumber.trim(), reason: reason.trim() || undefined },
      {
        onSuccess: () => {
          setPhoneNumber("");
          setReason("");
          setIsAddDialogOpen(false);
        },
      }
    );
  };

  const handleDelete = (phoneNumber: string) => {
    if (confirm(`Are you sure you want to remove ${phoneNumber} from the restricted list?`)) {
      deleteRestrictedNumber(phoneNumber);
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Restrict Flow</h1>
        <p className="text-muted-foreground">
          Manage phone numbers that are restricted from receiving automated flow messages
        </p>
      </div>

      <Alert>
        <Ban className="h-4 w-4" />
        <AlertDescription>
          Numbers added here will not receive automated flow messages. They can still receive manual messages from the inbox.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upload CSV</CardTitle>
            <CardDescription>
              Upload a CSV file with phone numbers (one per line)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <input
                type="file"
                ref={fileInputRef}
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                className="w-full"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload CSV File
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                className="w-full"
                asChild
              >
                <a href="/sample-restricted-numbers.csv" download="sample-restricted-numbers.csv">
                  <Download className="mr-2 h-4 w-4" />
                  Download Sample CSV
                </a>
              </Button>
              <p className="text-sm text-muted-foreground">
                CSV format: phone,reason (with header row)
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Add Number Manually</CardTitle>
            <CardDescription>
              Add a single phone number to the restricted list
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Restricted Number
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Restricted Number</DialogTitle>
                  <DialogDescription>
                    Enter the phone number to restrict from automated flows
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="phoneNumber">
                      Phone Number <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="phoneNumber"
                      placeholder="923090230074"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reason">Reason (Optional)</Label>
                    <Textarea
                      id="reason"
                      placeholder="Customer requested to opt-out"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      rows={3}
                    />
                  </div>
                  <Button
                    onClick={handleAddNumber}
                    disabled={!phoneNumber.trim() || isAdding}
                    className="w-full"
                  >
                    {isAdding ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Adding...
                      </>
                    ) : (
                      "Add Number"
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Restricted Numbers ({restrictedNumbers.length})</CardTitle>
          <CardDescription>
            List of all phone numbers restricted from automated flows
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : restrictedNumbers.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No restricted numbers yet. Upload a CSV or add numbers manually.
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Phone Number</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Added On</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {restrictedNumbers.map((number, index) => (
                    <TableRow key={number._id || number.phoneNumber || index}>
                      <TableCell className="font-medium">{number.phoneNumber}</TableCell>
                      <TableCell>{number.reason || "-"}</TableCell>
                      <TableCell>
                        {number.addedOn ? format(new Date(number.addedOn), "MMM dd, yyyy HH:mm") : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(number.phoneNumber)}
                          disabled={isDeleting}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
