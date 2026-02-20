import torch

print(f"PyTorch version: {torch.__version__}")
print(f"CUDA version in PyTorch: {torch.version.cuda}")

cuda_available = torch.cuda.is_available()
print(f"Is CUDA available? {cuda_available}")

if cuda_available:
    print(f"Number of GPUs: {torch.cuda.device_count()}")
    print(f"Current GPU Name: {torch.cuda.get_device_name(0)}")
    
    # Simple test: Move a tensor to GPU
    x = torch.rand(5, 3).to("cuda")
    print("\nGPU Check Success! Tensor moved to:", x.device)
else:
    print("\nGPU not detected. PyTorch is running on your CPU.")