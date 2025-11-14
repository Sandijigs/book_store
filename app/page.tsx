"use client";
import { useState, useEffect } from "react";
import { useAppKit, useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import { BrowserProvider, Contract, parseEther, formatEther } from "ethers";
import atm_abi from "../artifacts/contracts/BookStore.sol/BookStore.json";
import "./config/appkit"; // Import AppKit configuration

const usePurchase = (contract: Contract | null) => {
  async function purchaseBook(bookId: number, quantity: number) {
    if (!contract) {
      alert("Please connect your wallet first");
      return;
    }

    try {
      const transaction = await contract.purchaseBook(bookId, quantity, {
        value: parseEther("100"),
      });

      const receipt = await transaction.wait();

      console.log("Book purchased:", receipt);
      alert("Book purchased successfully!");
    } catch (error) {
      console.error("Error purchasing book:", error);
      alert("Error purchasing book. Check the console for details.");
    }
  }

  return purchaseBook;
};

const useAddBook = (contract: Contract | null) => {
  const [isLoading, setIsLoading] = useState(false);

  const addBook = async (title: string, author: string, price: string, stock: string) => {
    if (!contract) {
      alert("Please connect your wallet first");
      return;
    }

    try {
      setIsLoading(true);
      await contract.addBook(title, author, price, stock);
      setIsLoading(false);

      alert("Book added successfully!");
    } catch (error) {
      console.error("Error adding book:", error);
      setIsLoading(false);
      alert("Error adding book. Check the console for details.");
    }
  };

  return { addBook, isLoading };
};

const useGetBook = (contract: Contract | null) => {
  const [isLoading, setIsLoading] = useState(false);

  const getBook = async (bookId: number) => {
    if (!contract) {
      alert("Please connect your wallet first");
      return;
    }

    console.log(bookId);
    try {
      setIsLoading(true);
      console.log("Fetching book...");
      const book = await contract.getBook(bookId);
      setIsLoading(false);
      console.log("Book details:", book);
      return {
        title: book[1],
        author: book[2],
        price: formatEther(book[3]),
        stock: Number(formatEther(book[4])) * 1e18,
      };
    } catch (error) {
      console.error("Error getting book:", error);
      setIsLoading(false);
      throw error;
    }
  };

  return { isLoading, getBook };
};

export default function Home() {
  const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";
  const contractABI = atm_abi.abi;

  // AppKit hooks
  const { open } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const { walletProvider } = useAppKitProvider("eip155");

  const [contract, setContract] = useState<Contract | null>(null);

  // Initialize contract when wallet is connected
  useEffect(() => {
    const initContract = async () => {
      if (isConnected && walletProvider) {
        try {
          const ethersProvider = new BrowserProvider(walletProvider);
          const signer = await ethersProvider.getSigner();
          const contractInstance = new Contract(
            contractAddress,
            contractABI,
            signer
          );
          setContract(contractInstance);
          console.log("Contract connected!");
        } catch (error) {
          console.error("Error connecting to the contract:", error);
        }
      } else {
        setContract(null);
      }
    };

    initContract();
  }, [isConnected, walletProvider]);

  const purchaseBook = usePurchase(contract);
  const { addBook, isLoading } = useAddBook(contract);
  const { isLoading: isBookLoading, getBook } = useGetBook(contract);

  const [bookIdPurchase, setBookIdPurchase] = useState(0);
  const [quantity, setQuantity] = useState(0);

  const [bookDataAdd, setBookDataAdd] = useState({
    title: "",
    author: "",
    price: "",
    stock: "",
  });

  const [bookDataGet, setBookDataGet] = useState({
    title: "",
    author: "",
    price: "",
    stock: "",
  });

  const [bookIdGet, setBookIdGet] = useState(0);

  const handleBookIdGetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBookIdGet(Number(e.target.value));
  };

  const handleBookIdPurchaseChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBookIdPurchase(Number(e.target.value));
  };

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuantity(Number(e.target.value));
  };

  const bookDataAddChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBookDataAdd({
      ...bookDataAdd,
      [e.target.id]: e.target.value,
    });
  };

  return (
    <main className="min-h-screen px-24 py-12 flex flex-col">
      <h1 className="text-5xl font-bold w-full text-center pb-8 mb-8 text-blue-500 border-b">
        Book Store
      </h1>

      {/* Wallet connection section */}
      <div className="mx-auto mb-8">
        <appkit-button />
        {isConnected && address && (
          <div className="text-center mt-4">
            <p className="text-sm text-gray-600">
              Connected: {address.slice(0, 6)}...{address.slice(-4)}
            </p>
          </div>
        )}
      </div>

      {!isConnected && (
        <div className="text-center py-12">
          <p className="text-lg text-gray-600 mb-4">
            Please connect your wallet to interact with the Book Store
          </p>
        </div>
      )}

      {isConnected && contract && (
        <div className="flex flex-wrap gap-8 mt-4">
          {/* Purchase Book Section */}
          <div className="flex flex-col border p-4 gap-4 rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Purchase Book</h2>
            <label htmlFor="bookIdPurchase">Book ID:</label>
            <input
              type="number"
              id="bookIdPurchase"
              value={bookIdPurchase}
              className="input input-bordered w-full max-w-xs"
              onChange={handleBookIdPurchaseChange}
            />
            <label htmlFor="quantity">Quantity:</label>
            <input
              className="input input-bordered w-full max-w-xs"
              type="number"
              id="quantity"
              value={quantity}
              onChange={handleQuantityChange}
            />
            <button
              onClick={async () => {
                await purchaseBook(bookIdPurchase, quantity);
              }}
              className="btn btn-primary mt-4"
            >
              Purchase
            </button>
          </div>

          {/* Add Book Section */}
          <div className="flex flex-col border p-4 gap-4 rounded-lg">
            <h2 className="text-xl font-semibold mb-2">Add Book</h2>
            <label htmlFor="title">Title:</label>
            <input
              className="input input-bordered w-full max-w-xs"
              type="text"
              id="title"
              value={bookDataAdd.title}
              onChange={bookDataAddChange}
            />
            <label htmlFor="author">Author:</label>
            <input
              className="input input-bordered w-full max-w-xs"
              type="text"
              id="author"
              value={bookDataAdd.author}
              onChange={bookDataAddChange}
            />
            <label htmlFor="price">Price:</label>
            <input
              className="input input-bordered w-full max-w-xs"
              type="number"
              id="price"
              value={bookDataAdd.price}
              onChange={bookDataAddChange}
            />
            <label htmlFor="stock">Stock:</label>
            <input
              className="input input-bordered w-full max-w-xs"
              type="number"
              id="stock"
              value={bookDataAdd.stock}
              onChange={bookDataAddChange}
            />
            <button
              className="btn btn-primary"
              onClick={() => {
                addBook(
                  bookDataAdd.title,
                  bookDataAdd.author,
                  bookDataAdd.price,
                  bookDataAdd.stock
                );
              }}
              disabled={isLoading}
            >
              {isLoading ? "Adding..." : "Add Book"}
            </button>
          </div>

          {/* Get Book Section */}
          <div className="p-4 border rounded-lg w-1/3">
            <h2 className="text-xl font-semibold mb-4">Get Book Details</h2>

            <div className="w-full flex flex-col gap-4">
              <label htmlFor="bookIdGet">Book ID:</label>
              <input
                type="number"
                id="bookIdGet"
                value={bookIdGet}
                onChange={handleBookIdGetChange}
                className="input input-bordered w-full"
              />
              <button
                onClick={async () => {
                  try {
                    const book = await getBook(bookIdGet);
                    if (book) {
                      setBookDataGet({
                        title: book.title,
                        author: book.author,
                        price: book.price.toString(),
                        stock: book.stock.toString(),
                      });
                    }
                  } catch (err) {
                    console.log(err);
                    alert("Error fetching book details");
                  }
                }}
                className="btn btn-primary"
                disabled={isBookLoading}
              >
                {isBookLoading ? "Loading..." : "Get Book"}
              </button>
            </div>

            <div className="flex flex-col gap-4 mt-4">
              <h3 className="text-lg font-semibold">Book Details</h3>
              {isBookLoading ? (
                <p>Loading...</p>
              ) : (
                <div>
                  <p>
                    <strong>Title:</strong> {bookDataGet?.title}
                  </p>
                  <p>
                    <strong>Author:</strong> {bookDataGet?.author}
                  </p>
                  <p>
                    <strong>Price:</strong> {bookDataGet?.price}
                  </p>
                  <p>
                    <strong>Stock:</strong> {bookDataGet?.stock}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
