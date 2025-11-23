import { useState, useRef, useMemo, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CompactPagination } from "@/components/ui/compact-pagination";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ImagePopup } from "@/components/ImagePopup";
import {
  Search,
  Upload,
  Edit,
  Trash2,
  Tag,
  Download,
  Filter,
  User,
  Phone,
  Mail,
  RefreshCw,
  FileText,
} from "lucide-react";
import { useChats } from "@/hooks/useChats";
import { useLabels } from "@/hooks/useLabels";
import { useToast } from "@/hooks/use-toast";
import { API_CONFIG } from "@/config/api";

interface Contact {
  id: string;
  name: string;
  phone: string;
  profilePicUrl?: string;
  email?: string;
  labels: string[];
  lastSeen: string;
  status: "active" | "inactive";
  selected?: boolean;
}

export const ContactsManager = () => {
  const { chats, loading: chatsLoading, error: chatsError, refetchChats } = useChats();
  const { labels, loading: labelsLoading } = useLabels();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLabel, setSelectedLabel] = useState("all");
  const [showLabelModal, setShowLabelModal] = useState(false);
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const itemsPerPage = 10;

  // Convert chats to contacts format
  const contacts: Contact[] = useMemo(() => {
    return chats.map((chat) => {
      // Priority: savedName -> pushname -> notifyName -> name -> phone -> 'Unknown'
      const displayName = chat.savedName || chat.pushname || chat.notifyName || chat.name || chat.phone || "Unknown";
      const displayPhone = chat.phone || chat.number || chat.id || "";

      return {
        id: chat.id,
        name: displayName,
        phone: displayPhone,
        profilePicUrl: chat.profilePicUrl,
        email: undefined, // Not available in chat data
        labels: chat.labels ? chat.labels.map((label) => label.name) : [], // Get labels from chat data
        lastSeen: getRelativeTime(chat.timestamp * 1000),
        status: chat.timestamp > Date.now() - 24 * 60 * 60 * 1000 ? "active" : ("inactive" as "active" | "inactive"),
      };
    });
  }, [chats]);

  // Helper function to get relative time
  function getRelativeTime(timestamp: number) {
    const now = Date.now();
    const diff = now - timestamp;

    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    return `${days} day${days > 1 ? "s" : ""} ago`;
  }

  const filteredContacts = contacts.filter((contact) => {
    const matchesSearch =
      (contact.name || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
      (contact.phone || "").includes(searchQuery);
    const matchesLabel = selectedLabel === "all" || contact.labels.includes(selectedLabel);
    return matchesSearch && matchesLabel;
  });

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedLabel]);

  // Pagination logic
  const totalPages = Math.ceil(filteredContacts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedContacts = filteredContacts.slice(startIndex, endIndex);

  const handleSelectContact = (contactId: string) => {
    setSelectedContacts((prev) =>
      prev.includes(contactId) ? prev.filter((id) => id !== contactId) : [...prev, contactId],
    );
  };

  const handleSelectAll = () => {
    if (selectedContacts.length === filteredContacts.length) {
      setSelectedContacts([]);
    } else {
      setSelectedContacts(filteredContacts.map((c) => c.id));
    }
  };

  const handleCSVUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== "text/csv" && !file.name.toLowerCase().endsWith(".csv")) {
      toast({
        title: "Error",
        description: "Please select a valid CSV file",
        variant: "destructive",
      });
      return;
    }

    setIsImporting(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(`${API_CONFIG.BASE_URL}/import-contacts`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("jwt")}`,
          "ngrok-skip-browser-warning": "true",
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      if (result.ok) {
        toast({
          title: "Success",
          description: `Contacts imported successfully. ${result.imported || 0} contacts added.`,
        });
        // Refresh the contacts list
        refetchChats();
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to import contacts",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Import error:", error);
      toast({
        title: "Error",
        description: "Failed to import contacts. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsImporting(false);
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const downloadSampleCSV = () => {
    const sampleData = [
      ["Name", "Phone", "Labels"],
      ["John Doe", "+1234567890", "VIP,Customer"],
      ["Jane Smith", "+0987654321", "Lead"],
      ["Bob Johnson", "+1122334455", "Support,Premium"],
    ];

    const csvContent = sampleData.map((row) => row.map((field) => `"${field}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "contacts_sample.csv");
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  const exportContacts = (exportAll = false) => {
    const contactsToExport = exportAll
      ? filteredContacts
      : filteredContacts.filter((contact) => selectedContacts.includes(contact.id));

    if (contactsToExport.length === 0) {
      toast({
        title: "Warning",
        description: "No contacts to export",
        variant: "destructive",
      });
      return;
    }

    const csvData = [
      ["Name", "Phone", "Email", "Labels", "Status", "Last Seen"],
      ...contactsToExport.map((contact) => [
        contact.name,
        contact.phone,
        contact.email || "",
        contact.labels.join(","),
        contact.status,
        contact.lastSeen,
      ]),
    ];

    const csvContent = csvData.map((row) => row.map((field) => `"${field}"`).join(",")).join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `contacts_${exportAll ? "all" : "selected"}_${new Date().toISOString().split("T")[0]}.csv`,
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    toast({
      title: "Success",
      description: `${contactsToExport.length} contacts exported successfully`,
    });
  };

  const addLabelToSelected = (label: string) => {
    // This would integrate with the labels API to assign labels to contacts
    toast({
      title: "Info",
      description: `Label "${label}" functionality will be implemented soon`,
    });
  };

  if (chatsError) {
    return (
      <div className="p-4 sm:p-6">
        <div className="text-center py-8">
          <p className="text-red-500 mb-4">Error loading contacts: {chatsError}</p>
          <Button onClick={refetchChats}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-dashboard-bg min-h-screen">
        {/* Responsive Header */}
        <div className="flex flex-col space-y-4 sm:flex-row sm:items-center sm:justify-between sm:space-y-0 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold">Contacts</h1>

          {/* Action Buttons - Responsive Grid */}
          <div className="grid grid-cols-2 sm:flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={refetchChats}
              disabled={chatsLoading}
              className="text-xs sm:text-sm"
            >
              <RefreshCw className={`w-4 h-4 mr-1 sm:mr-2 ${chatsLoading ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">Refresh</span>
            </Button>

            {selectedContacts.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => exportContacts(false)}
                className="text-xs sm:text-sm col-span-2 sm:col-span-1"
              >
                <Download className="w-4 h-4 mr-1 sm:mr-2" />
                Export ({selectedContacts.length})
              </Button>
            )}
          </div>
        </div>

        {/* Responsive Filters */}
        <Card className="mb-6">
          <CardContent className="pt-4 sm:pt-6">
            <div className="space-y-4 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-4 sm:space-y-0">
              {/* Search Input */}
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search contacts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              {/* Labels Dropdown */}
              <div>
                <select
                  value={selectedLabel}
                  onChange={(e) => setSelectedLabel(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  disabled={labelsLoading}
                >
                  <option value="all">All Labels</option>
                  {labels.map((label) => (
                    <option key={label.id} value={label.name}>
                      {label.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <Button variant="outline" className="w-full sm:w-auto">
                <Filter className="w-4 h-4 mr-2" />
                More Filters
              </Button>

              {selectedContacts.length > 0 && (
                <Button variant="outline" onClick={() => setShowLabelModal(true)} className="w-full sm:w-auto">
                  <Tag className="w-4 h-4 mr-2" />
                  Add Label ({selectedContacts.length})
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {chatsLoading ? (
          <div className="text-center py-12">
            <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p>Loading contacts...</p>
          </div>
        ) : (
          <>
            {/* Desktop Table View - Hidden on Mobile */}
            <Card className="hidden md:block">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedContacts.length === filteredContacts.length && filteredContacts.length > 0}
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead className="hidden lg:table-cell">Phone</TableHead>

                    <TableHead className="hidden xl:table-cell">Labels</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="hidden lg:table-cell">Last Seen</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredContacts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                        No contacts found
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedContacts.map((contact) => (
                      <TableRow key={contact.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedContacts.includes(contact.id)}
                            onCheckedChange={() => handleSelectContact(contact.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <Avatar
                              className="cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={(e) => {
                                if (contact.profilePicUrl) {
                                  e.stopPropagation();
                                  setFullscreenImage(contact.profilePicUrl);
                                }
                              }}
                            >
                              {contact.profilePicUrl && <AvatarImage src={contact.profilePicUrl} alt={contact.name} />}
                              <AvatarFallback className="bg-primary/10 text-primary">
                                {(contact.name || "Unknown")
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <p className="font-medium truncate">{contact.name}</p>
                              <p className="text-sm text-muted-foreground lg:hidden truncate">{contact.phone}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          <div className="flex items-center space-x-2">
                            <Phone className="w-4 h-4 text-muted-foreground" />
                            <span className="truncate">{contact.phone}</span>
                          </div>
                        </TableCell>
                        {/* <TableCell className="hidden lg:table-cell">
                          {contact.email && (
                            <div className="flex items-center space-x-2">
                              <Mail className="w-4 h-4 text-muted-foreground" />
                              <span className="truncate">{contact.email}</span>
                            </div>
                          )}
                        </TableCell> */}
                        <TableCell className="hidden xl:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {contact.labels.length > 0 ? (
                              contact.labels.slice(0, 3).map((label, idx) => (
                                <Badge
                                  key={`${label}-${idx}`}
                                  className="text-xs flex items-center gap-1 px-2 py-0.5"
                                  style={{
                                    backgroundColor: "hsl(var(--primary) / 0.1)",
                                    color: "hsl(var(--primary))",
                                    borderColor: "hsl(var(--primary) / 0.3)",
                                    border: "1px solid",
                                  }}
                                >
                                  <Tag className="w-3 h-3" />
                                  {label}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-xs text-muted-foreground">No labels</span>
                            )}
                            {contact.labels.length > 3 && (
                              <Badge className="text-xs bg-muted text-muted-foreground">
                                +{contact.labels.length - 3}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={contact.status === "active" ? "default" : "secondary"}>
                            {contact.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">{contact.lastSeen}</TableCell>
                        <TableCell>
                          <div className="flex space-x-1">
                            <Button variant="ghost" size="sm">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </Card>

            {/* Mobile Card View - Small Screens Only */}
            <div className="md:hidden space-y-3">
              {filteredContacts.length === 0 ? (
                <Card>
                  <CardContent className="pt-6">
                    <div className="text-center py-12 text-muted-foreground">No contacts found</div>
                  </CardContent>
                </Card>
              ) : (
                paginatedContacts.map((contact) => (
                  <Card key={contact.id} className="overflow-hidden">
                    <CardContent className="p-3">
                      {/* Header with Contact Info */}
                      <div className="flex items-start gap-3 mb-3">
                        <Checkbox
                          checked={selectedContacts.includes(contact.id)}
                          onCheckedChange={() => handleSelectContact(contact.id)}
                          className="mt-1 flex-shrink-0"
                        />
                        <Avatar
                          className="cursor-pointer hover:opacity-80 transition-opacity flex-shrink-0 w-10 h-10"
                          onClick={(e) => {
                            if (contact.profilePicUrl) {
                              e.stopPropagation();
                              setFullscreenImage(contact.profilePicUrl);
                            }
                          }}
                        >
                          {contact.profilePicUrl && <AvatarImage src={contact.profilePicUrl} alt={contact.name} />}
                          <AvatarFallback className="bg-primary/10 text-primary text-sm">
                            {(contact.name || "Unknown")
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2 mb-1">
                            <h3 className="font-medium text-sm truncate">{contact.name}</h3>
                            <Badge
                              variant={contact.status === "active" ? "default" : "secondary"}
                              className="text-xs flex-shrink-0"
                            >
                              {contact.status}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-1.5 mb-1">
                            <Phone className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                            <p className="text-xs text-muted-foreground truncate">{contact.phone}</p>
                          </div>

                          {/* Chat Labels */}
                          <div className="flex flex-wrap gap-1 mt-2">
                            {contact.labels.length > 0 ? (
                              <>
                                {contact.labels.slice(0, 2).map((label, idx) => (
                                  <Badge
                                    key={`${label}-${idx}`}
                                    className="text-xs flex items-center gap-1 px-1.5 py-0"
                                    style={{
                                      backgroundColor: "hsl(var(--primary) / 0.1)",
                                      color: "hsl(var(--primary))",
                                      borderColor: "hsl(var(--primary) / 0.3)",
                                      border: "1px solid",
                                    }}
                                  >
                                    <Tag className="w-2.5 h-2.5" />
                                    {label}
                                  </Badge>
                                ))}
                                {contact.labels.length > 2 && (
                                  <Badge className="text-xs px-1.5 py-0 bg-muted text-muted-foreground">
                                    +{contact.labels.length - 2}
                                  </Badge>
                                )}
                              </>
                            ) : (
                              <span className="text-xs text-muted-foreground italic">No labels</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Footer with Last Seen and Actions */}
                      <div className="flex items-center justify-between pt-2 border-t">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <span className="font-medium">Last seen:</span>
                          <span>{contact.lastSeen}</span>
                        </div>
                        
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Pagination */}
            {filteredContacts.length > itemsPerPage && (
              <CompactPagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                className="mt-6"
              />
            )}
          </>
        )}

        {/* Label Modal */}
        {showLabelModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Add Label to Selected Contacts</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {labels.map((label) => (
                    <Button
                      key={label.id}
                      variant="outline"
                      onClick={() => {
                        addLabelToSelected(label.name);
                        setShowLabelModal(false);
                      }}
                      className="justify-start"
                    >
                      <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: label.color }} />
                      {label.name}
                    </Button>
                  ))}
                </div>
                <div className="flex justify-end space-x-2">
                  <Button variant="outline" onClick={() => setShowLabelModal(false)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Image Popup */}
        <ImagePopup
          imageUrl={fullscreenImage}
          isOpen={!!fullscreenImage}
          onClose={() => setFullscreenImage(null)}
          alt="Contact Profile Image"
        />

        <input type="file" ref={fileInputRef} onChange={handleCSVUpload} accept=".csv" className="hidden" />
      </div>
  );
};
