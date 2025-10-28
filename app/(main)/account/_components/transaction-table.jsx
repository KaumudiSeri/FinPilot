"use client";

import { bulkDeleteTransactions } from '@/actions/accounts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { categoryColors } from '@/data/categories';
import useFetch from '@/hooks/use-fetch';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock, MoreHorizontal, RefreshCw, Search, Trash, X } from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react'
import { BarLoader } from 'react-spinners';
import { toast } from 'sonner';

const ITEMS_PER_PAGE = 10;

const RECURRING_INTERVALS = {
    DAILY: "Daily",
    WEEKLY: "Weekly",
    MONTHLY: "Monthly",
    YEARLY: "Yearly",
  };

const TransactionTable = ({transactions}) => {

  const [selectedIds, setSelectedIds] = useState([]);
  const [sortConfig, setSortConfig] = useState({
    field: "date",
    direction: "desc",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [recurringFilter, setRecurringFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);


    // Memoized filtered and sorted transactions
  const filteredAndSortedTransactions = useMemo(() => {
    let result = [...transactions];

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      result = result.filter((transaction) =>
        transaction.description?.toLowerCase().includes(searchLower)
      );
    }

    // Apply type filter
    if (typeFilter) {
      result = result.filter((transaction) => transaction.type === typeFilter);
    }

    // Apply recurring filter
    if (recurringFilter) {
      result = result.filter((transaction) => {
        if (recurringFilter === "recurring") return transaction.isRecurring;
        return !transaction.isRecurring;
      });
    }

    // Apply sorting
    result.sort((a, b) => {
      let comparison = 0;

      switch (sortConfig.field) {
        case "date":
          comparison = new Date(a.date) - new Date(b.date);
          break;
        case "amount":
          comparison = a.amount - b.amount;
          break;
        case "category":
          comparison = a.category.localeCompare(b.category);
          break;
        default:
          comparison = 0;
      }

      return sortConfig.direction === "asc" ? comparison : -comparison;
    });

    return result;
  }, [transactions, searchTerm, typeFilter, recurringFilter, sortConfig]);

  const totalPages = Math.ceil(
    filteredAndSortedTransactions.length / ITEMS_PER_PAGE
  );
  const paginatedTransactions = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedTransactions.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
  }, [filteredAndSortedTransactions, currentPage]);



    const handleSort = (field) => {
        setSortConfig((current) => ({
          field,
          direction:
            current.field === field && current.direction === "asc" ? "desc" : "asc",
        }));
    };

    const handleSelect = (id) => {
        setSelectedIds((current) =>
          current.includes(id)
            ? current.filter((item) => item !== id)
            : [...current, id]
        );
    };

    const handleSelectAll = () => {
        setSelectedIds((current) =>
          current.length === paginatedTransactions.length
            ? []
            : paginatedTransactions.map((t) => t.id)
        );
    };

    const {
      loading: deleteLoading,
      fn: deleteFn,
      data: deleted,
    } = useFetch(bulkDeleteTransactions);

    const handleBulkDelete = async () => {
      if (selectedIds.length === 0) return;
    
      // Show confirmation popup
      const confirmDelete = window.confirm(
        `Are you sure you want to delete ${selectedIds.length} transactions?`
      );
    
      if (!confirmDelete) {
        // User canceled — clear selection
        setSelectedIds([]);
        return;
      }
    
      // Perform deletion
      await deleteFn(selectedIds);
    
      // Clear selected IDs after deletion
      setSelectedIds([]);
    };
    

    useEffect(() => {
      if (deleted && !deleteLoading) {
        toast.error("Transactions deleted successfully");
      }
    }, [deleted, deleteLoading]);

    const handlePageChange = (newPage) => {
      setCurrentPage(newPage);
      setSelectedIds([]); // Clear selections on page change
    };
  

    const handleClearFilters = () => {
      setSearchTerm("");
      setTypeFilter("");
      setRecurringFilter("");
      setSortConfig({ field: "date", direction: "desc" }); // reset sorting
      setCurrentPage(1);
      setSelectedIds([]);
    };
    


  return (
    <div className="space-y-8 px-5">
      {deleteLoading && (
        <BarLoader className="mt-4" width={"100%"} color="#f5832c" />
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
  {/* Search Bar */}
  <div className="relative flex items-center w-full sm:w-auto">
    <Search className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
    <Input
      placeholder="Search transactions..."
      value={searchTerm}
      onChange={(e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
      }}
      className="pl-8 border border-gray-300 focus:border-gray-400"
    />
  </div>

  {/* Filters and Actions */}
  <div className="flex flex-wrap items-center gap-2">
    {/* Type Filter */}
    <Select
      value={typeFilter}
      onValueChange={(value) => {
        setTypeFilter(value);
        setCurrentPage(1);
      }}
    >
      <SelectTrigger className="w-[140px] flex justify-between items-center border border-gray-300 focus:border-gray-400 bg-white">
        <SelectValue placeholder="All Types" />
        
      </SelectTrigger>
      <SelectContent className="bg-white border border-gray-200 shadow-md">
        <SelectItem className="hover:bg-gray-100" value="INCOME">Income</SelectItem>
        <SelectItem className="hover:bg-gray-100" value="EXPENSE">Expense</SelectItem>
      </SelectContent>
    </Select>

    {/* Recurring Filter */}
    <Select
      value={recurringFilter}
      onValueChange={(value) => {
        setRecurringFilter(value);
        setCurrentPage(1);
      }}
    >
      <SelectTrigger className="w-[170px] flex justify-between items-center border border-gray-300 focus:border-gray-400 bg-white">
        <SelectValue placeholder="All Transactions" />
        
      </SelectTrigger>
      <SelectContent className="bg-white border border-gray-200 shadow-md">
        <SelectItem className="hover:bg-gray-100" value="recurring">Recurring Only</SelectItem>
        <SelectItem className="hover:bg-gray-100" value="non-recurring">Non-recurring Only</SelectItem>
      </SelectContent>
    </Select>

    {/* Bulk Delete Button */}
    {selectedIds.length > 0 && (
      <Button
        variant="destructive"
        size="sm"
        onClick={handleBulkDelete}
        className="flex items-center bg-red-600 hover:bg-red-700 text-white"
      >
        <Trash className="h-4 w-4 mr-2" />
        Delete Selected ({selectedIds.length})
      </Button>
    )}

    {/* Clear Filters Button */}
    {(searchTerm || typeFilter || recurringFilter || sortConfig.field !== "date" || sortConfig.direction !== "desc") && (
      <Button
        variant="destructive"
        size="icon"
        onClick={handleClearFilters}
        title="Clear all filters"
        className="bg-red-600 hover:bg-red-700 text-white shrink-0"
      >
        <X className="h-4 w-4" />
      </Button>
    )}
  </div>
</div>



      {/* Transactions Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-gray-300">
              <TableHead className="w-[50px]">
                <Checkbox
                  checked={
                    selectedIds.length === paginatedTransactions.length &&
                    paginatedTransactions.length > 0
                  }
                  onCheckedChange={handleSelectAll}
                />
              </TableHead>
              <TableHead
  className="cursor-pointer"
  onClick={() => handleSort("date")}
>
  <div className="flex items-center">
    <span>Date</span>
    {sortConfig.field === "date" ? (
      sortConfig.direction === "asc" ? (
        <ChevronUp className="mt-[1px] h-4 w-4" />
      ) : (
        <ChevronDown className="mt-[1px] h-4 w-4" />
      )
    ) : (
      // Default (faded arrows)
      <div className="flex flex-col ml-1 opacity-40">
        <ChevronUp className="h-2 w-2 -mb-[2px]" />
        <ChevronDown className="h-2 w-2" />
      </div>
    )}
  </div>
</TableHead>

<TableHead>Description</TableHead>

{/* CATEGORY COLUMN */}
<TableHead
  className="cursor-pointer"
  onClick={() => handleSort("category")}
>
  <div className="flex items-center">
    <span>Category</span>
    {sortConfig.field === "category" ? (
      sortConfig.direction === "asc" ? (
        <ChevronUp className="mt-[1px] h-4 w-4" />
      ) : (
        <ChevronDown className="mt-[1px] h-4 w-4" />
      )
    ) : (
      <div className="flex flex-col ml-1 opacity-40">
        <ChevronUp className="h-2 w-2 -mb-[2px]" />
        <ChevronDown className="h-2 w-2" />
      </div>
    )}
  </div>
</TableHead>

{/* AMOUNT COLUMN */}
<TableHead
  className="cursor-pointer text-right"
  onClick={() => handleSort("amount")}
>
  <div className="flex items-center justify-end">
    <span>Amount</span>
    {sortConfig.field === "amount" ? (
      sortConfig.direction === "asc" ? (
        <ChevronUp className="mt-[1px] h-4 w-4" />
      ) : (
        <ChevronDown className="mt-[1px] h-4 w-4" />
      )
    ) : (
      <div className="flex flex-col ml-1 opacity-40">
        <ChevronUp className="h-2 w-2 -mb-[2px]" />
        <ChevronDown className="h-2 w-2" />
      </div>
    )}
  </div>
</TableHead>
              <TableHead>Recurring</TableHead>
              <TableHead className="w-[50px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedTransactions.length === 0 ? (
              <TableRow className="border-b border-gray-300">
                <TableCell
                  colSpan={7}
                  className="text-center text-muted-foreground"
                >
                  No transactions found
                </TableCell>
              </TableRow>
            ) : (
              paginatedTransactions.map((transaction) => (
                <TableRow key={transaction.id} className="border-b border-gray-300">
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.includes(transaction.id)}
                      onCheckedChange={() => handleSelect(transaction.id)}
                    />
                  </TableCell>
                  <TableCell>
                    {format(new Date(transaction.date), "PP")}
                  </TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell className="capitalize">
                    <span
                      style={{
                        background: categoryColors[transaction.category],
                      }}
                      className="px-2 py-1 rounded text-white text-sm"
                    >
                      {transaction.category}
                    </span>
                  </TableCell>
                  <TableCell
                    className={cn(
                      "text-right font-medium",
                      transaction.type === "EXPENSE"
                        ? "text-red-500"
                        : "text-green-500"
                    )}
                  >
                    {transaction.type === "EXPENSE" ? "-" : "+"}$
                    {transaction.amount.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    {transaction.isRecurring ? (
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger>
                            <Badge
                              variant="outline"
                              className="gap-1 bg-purple-100 text-purple-700 hover:bg-purple-200"
                            >
                              
                              <RefreshCw className="h-3 w-3" />
                              {
                                RECURRING_INTERVALS[
                                  transaction.recurringInterval
                                ]
                              }
                            </Badge>
                          </TooltipTrigger>
                          <TooltipContent className="bg-white text-gray-700 shadow-md rounded p-2">
                            <div className="text-sm">
                              <div className="font-medium">Next Date:</div>
                              <div>
                                {format(
                                  new Date(transaction.nextRecurringDate),
                                  "PPP"
                                )}
                              </div>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    ) : (
                      <Badge variant="outline" className="gap-1">
                        <Clock className="h-3 w-3" />
                        One-time
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="bg-white border border-gray-200 shadow-md">
                        <DropdownMenuItem
                          onClick={() =>
                            router.push(
                              `/transaction/create?edit=${transaction.id}`
                            )
                          }
                        >
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => deleteFn([transaction.id])} 
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="icon"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
      
    </div>
  )
}

export default TransactionTable